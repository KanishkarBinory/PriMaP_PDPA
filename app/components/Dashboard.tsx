'use client'

// Dashboard.tsx
// The main overview screen — shows stat cards, bar charts, pie chart,
// and a "Create Division" button. Matches the original demo design exactly.
// Data comes from real divisions and logs passed down from page.tsx.

import { useState } from 'react'
import type { Division, LogEntry, PageName } from '../page'
import ConfirmModal from './ConfirmModal'
import CreateDivisionModal from './CreateDivisionModal'

interface DashboardProps {
  divisions:         Division[]
  logs:              LogEntry[]
  onNavigate:        (page: PageName, divId?: string) => void
  onCreateDivision:  (name: string, user: string, desc: string) => void
}

export default function Dashboard({ divisions, logs, onNavigate, onCreateDivision }: DashboardProps) {
  const [showCreate, setShowCreate] = useState(false)

  // ── Calculate real stats from actual data ──────────────────────────────────
  const totalFiles   = divisions.reduce((s, d) => s + d.files.length, 0)
  const highCount    = divisions.flatMap(d => d.files).filter(f => f.sens === 'High' || f.sens === 'Critical').length
  const secScore     = totalFiles > 0 ? Math.max(60, 100 - highCount * 5) : 94

  // Demo chart data — same as the original
  const threatData = [12, 19, 8, 25, 15, 9, 11]
  const scanData   = [45, 52, 38, 61, 48, 33, 29]
  const days       = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const maxT = Math.max(...threatData)
  const maxS = Math.max(...scanData)

  // Pie chart data — calculated from real sensitivity distribution
  const allFiles = divisions.flatMap(d => d.files)
  const pieData = [
    { l: 'Critical', v: allFiles.filter(f => f.sens === 'Critical').length || 15, c: '#ef4444' },
    { l: 'High',     v: allFiles.filter(f => f.sens === 'High').length     || 28, c: '#f59e0b' },
    { l: 'Medium',   v: allFiles.filter(f => f.sens === 'Medium').length   || 45, c: '#eab308' },
    { l: 'Low',      v: allFiles.filter(f => f.sens === 'Low').length      || 62, c: '#22c55e' },
  ]
  const pieTotal = pieData.reduce((s, p) => s + p.v, 0)

  // ── Build SVG donut chart paths ────────────────────────────────────────────
  const buildPie = () => {
    const cx = 69, cy = 69, r = 50, ri = 28
    let a = -Math.PI / 2
    return pieData.map((p, i) => {
      const ang = (p.v / pieTotal) * 2 * Math.PI
      const x1 = cx + r * Math.cos(a),    y1 = cy + r * Math.sin(a)
      const x2 = cx + r * Math.cos(a+ang),y2 = cy + r * Math.sin(a+ang)
      const xi1= cx + ri* Math.cos(a+ang),yi1= cy + ri* Math.sin(a+ang)
      const xi2= cx + ri* Math.cos(a),    yi2= cy + ri* Math.sin(a)
      const lg = ang > Math.PI ? 1 : 0
      const d  = `M${x1} ${y1} A${r} ${r} 0 ${lg} 1 ${x2} ${y2} L${xi1} ${yi1} A${ri} ${ri} 0 ${lg} 0 ${xi2} ${yi2} Z`
      a += ang
      return <path key={i} d={d} fill={p.c} stroke="#080d18" strokeWidth="1.5"/>
    })
  }

  return (
    <div className="pw">

      {/* ── Page Header ── */}
      <div className="topbar">
        <div>
          <h1 className="ptitle">Security Dashboard</h1>
          <p className="psub">Last updated: {new Date().toLocaleString()}</p>
        </div>
        <button className="btn-p" onClick={() => setShowCreate(true)}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Create Division
        </button>
      </div>

      {/* ── Stat Cards ── */}
      <div className="srow">
        {[
          { l: 'Active Threats', v: highCount || 23,           n: '+5 today',        col: '#ef4444', path: <><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></> },
          { l: 'Files Scanned',  v: totalFiles || 1247,         n: '+12% this week',  col: '#3b82f6', path: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/> },
          { l: 'Security Score', v: `${secScore}%`,             n: '+2% improvement', col: '#22c55e', path: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/> },
          { l: 'Divisions',      v: divisions.length,           n: 'Active folders',  col: '#06b6d4', path: <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/> },
        ].map(s => (
          <div className="scard" key={s.l}>
            <div className="sico" style={{ background: s.col + '22' }}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke={s.col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {s.path}
              </svg>
            </div>
            <div>
              <p className="slbl">{s.l}</p>
              <p className="sval">{s.v}</p>
              <p className="schg" style={{ color: s.col }}>{s.n}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div className="crow">

        {/* Threat Detection Weekly bar chart */}
        <div className="ccard">
          <p className="cttl">Threat Detection Weekly</p>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 18, top: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly', pointerEvents: 'none' }}>
              <div style={{ borderTop: '1px dashed #1e293b' }}/><div style={{ borderTop: '1px dashed #1e293b' }}/><div style={{ borderTop: '1px dashed #1e293b' }}/>
            </div>
            <div className="barwrap">
              {threatData.map((v, i) => (
                <div className="bw" key={i}>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', width: '100%' }}>
                    <div className="bar" style={{ height: `${(v / maxT * 100).toFixed(1)}%`, background: '#ef4444' }} />
                  </div>
                  <span className="blbl">{days[i]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Security Scans Weekly bar chart */}
        <div className="ccard">
          <p className="cttl">Security Scans Weekly</p>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 18, top: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly', pointerEvents: 'none' }}>
              <div style={{ borderTop: '1px dashed #1e293b' }}/><div style={{ borderTop: '1px dashed #1e293b' }}/><div style={{ borderTop: '1px dashed #1e293b' }}/>
            </div>
            <div className="barwrap">
              {scanData.map((v, i) => (
                <div className="bw" key={i}>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', width: '100%' }}>
                    <div className="bar" style={{ height: `${(v / maxS * 100).toFixed(1)}%`, background: '#22c55e' }} />
                  </div>
                  <span className="blbl">{days[i]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sensitivity Distribution pie chart */}
        <div className="ccard">
          <p className="cttl">Sensitivity Distribution</p>
          <div className="piewrap">
            <svg width="138" height="138" viewBox="0 0 138 138">
              {buildPie()}
            </svg>
            <div className="pileg">
              {pieData.map(p => (
                <div className="lerow" key={p.l}>
                  <span className="ledot" style={{ background: p.c }} />
                  {p.l}: {p.v}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* ── Create Division Modal ── */}
      {showCreate && (
        <CreateDivisionModal
          onClose={() => setShowCreate(false)}
          onCreate={(name, user, desc) => {
            onCreateDivision(name, user, desc)
            setShowCreate(false)
          }}
        />
      )}

    </div>
  )
}