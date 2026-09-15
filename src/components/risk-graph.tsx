"use client";

import React, { useState } from "react";
import { RiskRelationshipNode, RiskRelationshipEdge } from "@/lib/types";
import { ShieldAlert, AlertOctagon, User, Store, Package, Smartphone, AlertTriangle } from "lucide-react";

interface RiskGraphProps {
  nodes: RiskRelationshipNode[];
  edges: RiskRelationshipEdge[];
}

export function RiskGraphVisualizer({ nodes, edges }: RiskGraphProps) {
  const [selectedNode, setSelectedNode] = useState<RiskRelationshipNode | null>(nodes[0] || null);

  const getNodeIcon = (type: RiskRelationshipNode["type"]) => {
    switch (type) {
      case "CUSTOMER": return <User size={16} />;
      case "VENDOR": return <Store size={16} />;
      case "BOOKING": return <Package size={16} />;
      case "DEVICE": return <Smartphone size={16} />;
      case "FRAUD_FLAG": return <AlertOctagon size={16} />;
      default: return <AlertTriangle size={16} />;
    }
  };

  const getNodeColor = (level: RiskRelationshipNode["risk_level"]) => {
    switch (level) {
      case "CRITICAL": return { bg: "#fef2f2", border: "#ef4444", text: "#991b1b" };
      case "HIGH": return { bg: "#fff7ed", border: "#f97316", text: "#9a3412" };
      case "MEDIUM": return { bg: "#fffbebe", border: "#f59e0b", text: "#92400e" };
      default: return { bg: "#ecfdf5", border: "#10b981", text: "#065f46" };
    }
  };

  return (
    <div
      style={{
        backgroundColor: "#111827",
        borderRadius: 16,
        padding: 20,
        color: "#ffffff",
        border: "1px solid #374151"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#f87171", display: "flex", alignItems: "center", gap: 8 }}>
            <ShieldAlert size={18} />
            Risk & Collusion Relationship Graph
          </div>
          <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>
            Simulated entity link analysis for multi-account detection & fraud investigation
          </div>
        </div>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            padding: "3px 8px",
            borderRadius: 12,
            backgroundColor: "rgba(239, 68, 68, 0.15)",
            color: "#f87171",
            border: "1px solid rgba(239, 68, 68, 0.3)"
          }}
        >
          SIMULATED GRAPH
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 260px", gap: 16 }}>
        {/* Node Network Display Area */}
        <div
          style={{
            backgroundColor: "#1f2937",
            borderRadius: 12,
            padding: 16,
            minHeight: 260,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            position: "relative"
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase" }}>
            Entity Link Map
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
            {nodes.map(node => {
              const style = getNodeColor(node.risk_level);
              const isSelected = selectedNode?.id === node.id;
              return (
                <button
                  key={node.id}
                  onClick={() => setSelectedNode(node)}
                  style={{
                    backgroundColor: style.bg,
                    border: `2px solid ${isSelected ? "#ffffff" : style.border}`,
                    borderRadius: 10,
                    padding: "8px 12px",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    cursor: "pointer",
                    boxShadow: isSelected ? "0 0 12px rgba(255,255,255,0.4)" : "none",
                    transition: "all 0.15s ease"
                  }}
                >
                  <span style={{ color: style.text }}>{getNodeIcon(node.type)}</span>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: style.text }}>{node.label}</div>
                    {node.sub_label && <div style={{ fontSize: 10, color: style.text, opacity: 0.8 }}>{node.sub_label}</div>}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Relationship Connections List */}
          <div style={{ marginTop: "auto", paddingTop: 12, borderTop: "1px solid #374151" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", marginBottom: 6 }}>Discovered Relationships</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 90, overflowY: "auto" }}>
              {edges.map((edge, idx) => (
                <div key={idx} style={{ fontSize: 11, color: "#d1d5db", display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontWeight: 700, color: "#f87171" }}>{edge.source}</span>
                  <span style={{ color: "#6b7280" }}>→ [{edge.relation}] →</span>
                  <span style={{ fontWeight: 700, color: "#60a5fa" }}>{edge.target}</span>
                  {edge.risk_signal && <span style={{ color: "#f59e0b", fontStyle: "italic" }}>({edge.risk_signal})</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Selected Entity Inspector Panel */}
        <div
          style={{
            backgroundColor: "#1f2937",
            borderRadius: 12,
            padding: 16,
            display: "flex",
            flexDirection: "column"
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase" }}>
            Entity Inspector
          </div>

          {selectedNode ? (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#ffffff" }}>{selectedNode.label}</div>
              <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>Type: {selectedNode.type}</div>

              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 11, color: "#9ca3af" }}>Risk Level</div>
                <div style={{ fontSize: 12, fontWeight: 800, color: getNodeColor(selectedNode.risk_level).border }}>
                  {selectedNode.risk_level} RISK
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 11, color: "#9ca3af" }}>Entity Identifier</div>
                <div style={{ fontSize: 12, fontFamily: "monospace", color: "#e5e7eb" }}>{selectedNode.id}</div>
              </div>

              <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px solid #374151" }}>
                <button
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: 8,
                    backgroundColor: "#ef4444",
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: 12,
                    border: "none",
                    cursor: "pointer"
                  }}
                  onClick={() => alert(`Investigating entity ${selectedNode.id}`)}
                >
                  Initiate Risk Freeze
                </button>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 12, color: "#6b7280", marginTop: 20 }}>Select a node in the graph to view details</div>
          )}
        </div>
      </div>
    </div>
  );
}
