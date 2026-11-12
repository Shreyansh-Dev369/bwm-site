"use client";

import { useEffect, useRef, useState } from "react";
import { getBwmWebSocketUrl } from "./b2c-api";

export interface RealtimeMessage {
  event: string;
  data: Record<string, unknown>;
}

/**
 * Resilient WebSocket subscription hook with automatic reconnection
 * and graceful fallback to periodic polling in restricted WebViews.
 */
export function useBwmRealtime({
  role,
  entityId,
  bookingId,
  enabled = true,
  onEvent,
  pollIntervalMs = 8000,
  onPoll,
}: {
  role: "CUSTOMER" | "VENDOR";
  entityId: string;
  bookingId?: string;
  enabled?: boolean;
  onEvent?: (msg: RealtimeMessage) => void;
  pollIntervalMs?: number;
  onPoll?: () => void;
}) {
  const [wsConnected, setWsConnected] = useState(false);
  const onEventRef = useRef(onEvent);
  const onPollRef = useRef(onPoll);

  useEffect(() => {
    onEventRef.current = onEvent;
    onPollRef.current = onPoll;
  }, [onEvent, onPoll]);

  useEffect(() => {
    if (!enabled || !entityId) return;
    let active = true;
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
    let hasConnectedOnce = false;
    let consecutiveFailures = 0;

    const connect = () => {
      if (!active) return;
      const url = getBwmWebSocketUrl(role, entityId, bookingId);
      if (!url) return;
      try {
        ws = new WebSocket(url);
        ws.onopen = () => {
          if (!active) return;
          hasConnectedOnce = true;
          consecutiveFailures = 0;
          setWsConnected(true);
          heartbeatTimer = setInterval(() => {
            if (ws && ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ action: "PING" }));
            }
          }, 25000);
        };
        ws.onmessage = (ev) => {
          try {
            const parsed = JSON.parse(ev.data) as RealtimeMessage;
            if (parsed.event && parsed.event !== "PONG" && parsed.event !== "ECHO") {
              onEventRef.current?.(parsed);
            }
          } catch {
            // ignore non-JSON frames
          }
        };
        ws.onclose = () => {
          if (!active) return;
          setWsConnected(false);
          if (heartbeatTimer) clearInterval(heartbeatTimer);
          consecutiveFailures += 1;
          // In frontend-only / offline environments, avoid hammering closed WebSocket ports.
          if (!hasConnectedOnce && consecutiveFailures >= 1) return;
          reconnectTimer = setTimeout(connect, Math.min(30000, 3500 * consecutiveFailures));
        };
        ws.onerror = () => {
          ws?.close();
        };
      } catch {
        setWsConnected(false);
      }
    };

    connect();

    const pollTimer = setInterval(() => {
      onPollRef.current?.();
    }, pollIntervalMs);

    return () => {
      active = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      clearInterval(pollTimer);
      ws?.close();
    };
  }, [role, entityId, bookingId, enabled, pollIntervalMs]);

  return { wsConnected };
}
