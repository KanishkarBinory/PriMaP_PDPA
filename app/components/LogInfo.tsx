'use client'

// LogInfo.tsx
// The audit log page — shows session activity table and the full system event log.
// Data comes from the real logs array passed down from page.tsx.
// Also fetches from the FastAPI /audit-logs endpoint to show real backend scans.

import { useState, useEffect } from 'react'
import type { LogEntry } from '../page'

interface LogInfoProps {
  logs: LogEntry[]
}

interface BackendLog {
  id: number
  timestamp: string
  filename: string
  file_type: string
  risk_score: number
  sensitivity_level: string
  total_findings: number
  breach_alert: string
  processing_time: number
}

// Demo session data — same as the original HTML demo
const mTs = (m: number) => new Date(Date.now() - m * 60000).toLocaleString()
const DEMO_SESSIONS = [
  { user: 'admin.root', login: mTs(66), logout: mTs(11), spent: '55m 00s', acts: 18, status: 'Offline' },
  { user: 'john.smith',  login: mTs(30), logout: mTs(6),  spent: '24m 00s', acts: 9,  status: 'Offline' },
  { user: 'sarah.lee',   login: mTs(47), logout: mTs(4),  spent: '43m 00s', acts: 12, status: 'Offline' },
  { user: 'mike.tan',    login: mTs(40), logout: mTs(6),  spent: '34m 00s', acts: 7,  status: 'Offline' },
  { user: 'priya.nair',  login: mTs(35), logout: mTs(5),  spent: '30m 00s', acts: 6,  status: 'Offline' },
  { user: 'You',         login: new Date().toLocaleString(), logout: 'Active', spent: 'Active', acts: 1, status: 'Online' },
]

export default function LogInfo({ logs }: LogInfoProps) {
  const [filter,      setFilter]      = useState('all')
  const [backendLogs, setBackendLogs] = useState<BackendLog[]>([])

  // Fetch real AI analysis logs from FastAPI on mount
  useEffect(() => {
    fetch('http://localhost:8000/audit-logs')
      .then(r => r.json())
      .then(d => setBackendLogs(d.logs || []))
      .catch(() => {}) // Silently fail — backend might not be running
  }, [])

  // Summary stats
  const total   = logs.length
  const critical= logs.filter(l => l.sv === 'critical').length
  const users   = new Set(logs.filter(l => l.u !== 'System' && l.u !== 'Unknown').map(l => l.u)).size
  const uploads = logs.filter(l => l.ev === 'File Upload').length

  // Filter the event log
  const filtered = filter === 'all' ? logs : logs.filter(l => l.sv === filter)

  // Badge color map for severity levels
  const badgeColor = (sv: string) => ({ info: '#3b82f6', success: '#22c55e', high: '#f59e0b', critical: '#ef4444' } as Record<string,string>)[sv] || '#3b82f6'

  return (
    <div className="pw">

      <div className="topbar">
        <div>
          <h1 className="ptitle">Log Information</h1>
          <p className="psub">Audit trail and session analytics</p>
        </div>
      </div>

      {/* ── Summary Stats ── */}
      <div className="lsumrow">
        <div className="lsumc"><p className="lsumt">Total Events</p>    <p className="lsumv">{total}</p>   <p className="lsums">All recorded</p></div>
        <div className="lsumc"><p className="lsumt">Security Alerts</p> <p className="lsumv" style={{ color: '#ef4444' }}>{critical}</p> <p className="lsums">Critical events</p></div>
        <div className="lsumc"><p className="lsumt">Active Users</p>    <p className="lsumv" style={{ color: '#22c55e' }}>{users}</p>   <p className="lsums">Unique sessions</p></div>
        <div className="lsumc"><p className="lsumt">File Uploads</p>    <p className="lsumv" style={{ color: '#3b82f6' }}>{uploads}</p> <p className="lsums">Files processed</p></div>
      </div>

      {/* ── User Session Activity ── */}
      <p className="cttl" style={{ marginBottom: 10 }}>User Session Activity</p>
      <table className="stbl" style={{ marginBottom: 24 }}>
        <thead>
          <tr>
            <th>User</th><th>Login Time</th><th>Logout Time</th>
            <th>Time Spent</th><th>Actions</th><th>Status</th>
          </tr>
        </thead>
        <tbody>
          {DEMO_SESSIONS.map((s, i) => {
            const sc = s.status === 'Online' ? '#22c55e' : '#64748b'
            const tc = s.status === 'Online' ? '#22c55e' : s.spent === 'Active' ? 'var(--tx)' : '#3b82f6'
            return (
              <tr key={i}>
                <td style={{ fontWeight: 600, color: 'var(--tx)' }}>{s.user}</td>
                <td style={{ fontSize: 10 }}>{s.login}</td>
                <td style={{ fontSize: 10 }}>{s.logout}</td>
                <td style={{ color: tc, fontWeight: 600 }}>{s.spent}</td>
                <td>{s.acts} events</td>
                <td><span className="sbadge" style={{ background: sc+'22', color: sc }}>{s.status}</span></td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {/* ── Backend AI Scan Logs (if available) ── */}
      {backendLogs.length > 0 && (
        <>
          <p className="cttl" style={{ marginBottom: 10 }}>AI Document Analysis History</p>
          <table className="stbl" style={{ marginBottom: 24 }}>
            <thead>
              <tr><th>File</th><th>Risk Score</th><th>Sensitivity</th><th>Findings</th><th>Scanned At</th></tr>
            </thead>
            <tbody>
              {backendLogs.slice(0, 10).map(log => (
                <tr key={log.id}>
                  <td style={{ color: 'var(--tx)', fontWeight: 600, maxWidth: 200 }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.filename}</div>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'Orbitron,sans-serif', fontWeight: 700, fontSize: 13, color: log.risk_score >= 75 ? '#ef4444' : log.risk_score >= 40 ? '#f59e0b' : '#22c55e' }}>
                      {log.risk_score}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${log.sensitivity_level?.toLowerCase()}`}>{log.sensitivity_level}</span>
                  </td>
                  <td style={{ color: 'var(--tx)' }}>{log.total_findings}</td>
                  <td style={{ fontSize: 10 }}>{new Date(log.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* ── System Event Log ── */}
      <p className="cttl" style={{ marginBottom: 10 }}>System Event Log</p>
      <div className="lfilterrow">
        {['all', 'info', 'success', 'high', 'critical'].map(f => (
          <button key={f} className={`fbtn${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <table className="ltbl">
        <thead>
          <tr><th>Timestamp</th><th>User</th><th>Event</th><th>Division</th><th>Detail</th><th>Severity</th></tr>
        </thead>
        <tbody>
          {filtered.map((log, i) => {
            const c = badgeColor(log.sv)
            return (
              <tr key={i}>
                <td style={{ fontSize: 10, color: 'var(--tx3)' }}>{log.ts}</td>
                <td style={{ fontWeight: 600, color: 'var(--tx)' }}>{log.u}</td>
                <td>{log.ev}</td>
                <td>{log.dv}</td>
                <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 10 }}>{log.dt}</td>
                <td><span className="sbadge" style={{ background: c+'22', color: c }}>{log.sv}</span></td>
              </tr>
            )
          })}
        </tbody>
      </table>

    </div>
  )
}