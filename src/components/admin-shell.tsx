"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Server,
  Database,
  ExternalLink,
  Cpu,
  CheckCircle2,
  FileText,
  Users,
  Building2,
  Scale,
  Wallet,
  AlertTriangle,
  RefreshCw,
  Zap,
  ArrowRight,
  Sparkles,
  Layers,
  Lock,
  FileCheck2
} from "lucide-react";
import { API_BASE_URL, bwmApiClient } from "@/lib/api-client";

export function AdminShell() {
  const [apiConnected, setApiConnected] = useState<boolean | null>(null);
  const [backendStats, setBackendStats] = useState<Record<string, unknown> | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  useEffect(() => {
    async function checkHealth() {
      try {
        setLoadingStats(true);
        const statsRes = await bwmApiClient.getMaterialStats();
        if (statsRes.success) {
          setApiConnected(true);
          setBackendStats(statsRes.stats);
        } else {
          setApiConnected(true);
        }
      } catch (err) {
        console.warn("Backend API status check:", err);
        setApiConnected(false);
      } finally {
        setLoadingStats(false);
      }
    }
    checkHealth();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Notice */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-cyan-400" />
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
                  BWM Admin Hub & Architecture Control Center
                </h1>
              </div>
              <p className="text-sm text-slate-400 max-w-2xl">
                Dedicated Administrative Control System for BWM Platform Governance. The frontend client integrates directly with the authoritative PostgreSQL FastAPI backend and the standalone BWM Admin Hub.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold border ${
                apiConnected === true
                  ? "bg-emerald-950/80 border-emerald-800 text-emerald-300"
                  : apiConnected === false
                  ? "bg-rose-950/80 border-rose-800 text-rose-300"
                  : "bg-slate-800 border-slate-700 text-slate-400 animate-pulse"
              }`}>
                <Server className="w-4 h-4" />
                <span>
                  {apiConnected === true ? "FastAPI Backend Online" : apiConnected === false ? "Backend API Offline" : "Checking Backend..."}
                </span>
              </div>

              <a
                href="https://github.com/Shreyansh-Dev369/BWM-Admin-Hub.git"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-bold rounded-2xl transition-all shadow-lg shadow-cyan-950/40 flex items-center gap-2"
              >
                <span>Launch Standalone Admin Hub</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Backend API Connection Status Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Authoritative API Base</span>
              <Cpu className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-sm font-bold font-mono text-cyan-300 truncate">{API_BASE_URL}</div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Database Architecture</span>
              <Database className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-sm font-bold text-emerald-300">PostgreSQL Relational DB</div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>External App Roles</span>
              <Users className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-sm font-bold text-amber-300">Customer • B2C • B2B Vendor</div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>CPCB & EPR Compliance</span>
              <FileCheck2 className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-sm font-bold text-purple-300">Form-6 Manifest Engine</div>
          </div>
        </div>

        {/* Entity Alignment Grid */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" />
              BWM Admin Hub & Backend Database Model Entity Mapping
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              All administrative governance models are maintained in the PostgreSQL database and consumed by the standalone BWM Admin Hub app.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
                <FileText className="w-4 h-4" /> Bookings & Listings
              </div>
              <p className="text-xs text-slate-300">
                Authoritative transaction lifecycle: <code className="text-cyan-300 font-mono">DRAFT → SUBMITTED → AI_REVIEW → VENDOR_MATCHING → ASSIGNED → QC_COMPLETED → PRICE_SUBMITTED → ACCEPTED → COMPLETED</code>.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <Scale className="w-4 h-4" /> Physical Manual QC
              </div>
              <p className="text-xs text-slate-300">
                Category-aware inspection templates with mandatory Arrival OTP verification, weight math (<code className="text-emerald-300 font-mono">Net = Gross - Tare</code>), and Vision AI vs. Manual comparison.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                <Wallet className="w-4 h-4" /> Vendor Wallet & Escrow
              </div>
              <p className="text-xs text-slate-300">
                Strict separation of <code className="text-amber-300 font-mono">Working Balance</code>, <code className="text-amber-300 font-mono">Lead Fee</code>, <code className="text-amber-300 font-mono">Hold / Reservation</code>, and <code className="text-amber-300 font-mono">Settlements</code>.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase tracking-wider">
                <Building2 className="w-4 h-4" /> Material Master Taxonomy
              </div>
              <p className="text-xs text-slate-300">
                Authoritative database material catalog across all canonical categories: E-Waste, Batteries, Ferrous/Non-Ferrous, Paper, Plastics, and Hazardous waste.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" /> Retention & Disputes
              </div>
              <p className="text-xs text-slate-300">
                Customer rejection of final QC valuation triggers support retention review without penalizing customer trust score or mislabelling rejection as fraud.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-blue-400 font-bold text-xs uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" /> Compliance & Form-6
              </div>
              <p className="text-xs text-slate-300">
                CPCB and SPCB EPR Form-6 digital destruction certificate generation and regulatory audit logs.
              </p>
            </div>
          </div>
        </div>

        {/* Action Bar to Portal & Application Shells */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-6 bg-slate-900/60 border border-slate-800 rounded-2xl">
          <div className="text-xs text-slate-400">
            Looking for Customer or Vendor Application portals?
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/user"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 rounded-xl transition-all"
            >
              Customer Dashboard
            </Link>
            <Link
              href="/dashboard/vendor/b2c"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-300 border border-slate-700 rounded-xl transition-all"
            >
              Doorstep B2C Vendor
            </Link>
            <Link
              href="/dashboard/vendor/b2b"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-300 border border-slate-700 rounded-xl transition-all"
            >
              Corporate B2B Vendor
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
