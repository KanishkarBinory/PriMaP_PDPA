'use client'

// page.tsx — The root of the entire application.
// This file manages the global app state: who is logged in,
// which page is active, and all the divisions/files data.
// It passes this state down to every child component via props.

import { useState, useEffect } from 'react'
import AuthScreen from './components/AuthScreen'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import DivisionsPage from './components/DivisionsPage'
import DivisionDetail from './components/DivisionDetail'
import LogInfo from './components/LogInfo'
import AboutPDPA from './components/AboutPDPA'

// ── Type Definitions ──────────────────────────────────────────────────────────
// These types describe the shape of our data. TypeScript uses them to
// catch mistakes before the app even runs.

export interface FileEntry {
  id: string
  name: string
  size: string
  type: string
  sens: string          // Low / Medium / High / Critical
  threats: number
  scannedAt: string
  // Real AI analysis result from FastAPI backend (optional — only set when analyzed by backend)
  analysisResult?: AnalysisResult | null
  // PII data (simulated for files the backend can't process like images)
  pii?: PIIData
}

export interface PIIData {
  personalName: number
  nicNo: number
  bankAccount: number
  occupation: number
  birthCert: number
  passport: number
  tin: number
  bloodGroup: number
  eduCert: number
  policeReport: number
}

export interface Division {
  id: string
  name: string
  user: string
  desc: string
  files: FileEntry[]
  createdAt: string
}

export interface LogEntry {
  ts: string
  u: string
  ev: string
  dv: string
  dt: string
  sv: string  // info / success / high / critical
}

export interface AnalysisResult {
  status: string
  filename: string
  processing_time_seconds: number
  risk_score: number
  sensitivity_level: string
  color_code: string
  summary: string
  data_breach_alert: string | null
  recommendations: string[]
  category_breakdown: Record<string, { highest_score: number; total_count: number; entity_types: string[] }>
  top_findings: Array<{
    entity_type: string
    category: string
    matched_text: string
    base_score: number
    context_confidence_percent: number
    adjusted_score: number
    occurrences: number
    context_snippet: string
  }>
  total_sensitive_items_found: number
}

// Page type union — only these strings are valid page identifiers
export type PageName = 'dashboard' | 'divisions' | 'detail' | 'logs' | 'pdpa'

// ── Helper: generate a unique ID ──────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 10)

// ── Helper: make a timestamp N minutes ago ────────────────────────────────────
const mTs = (m: number) => new Date(Date.now() - m * 60000).toLocaleString()

// ── Initial demo log data (same as the original HTML demo) ───────────────────
const INITIAL_LOGS: LogEntry[] = [
  { ts: mTs(0),  u: 'System',      ev: 'Platform Start',      dv: 'System', dt: 'SENTINEL initialised',                          sv: 'info' },
  { ts: mTs(1),  u: 'admin.root',  ev: 'Login',               dv: 'System', dt: 'Admin authenticated - elevated access',          sv: 'success' },
  { ts: mTs(30), u: 'Unknown',     ev: 'Unauthorized Access',  dv: 'System', dt: 'Failed login - IP: 192.168.1.104',               sv: 'critical' },
  { ts: mTs(31), u: 'Unknown',     ev: 'Unauthorized Access',  dv: 'System', dt: 'Failed login - IP: 192.168.1.104',               sv: 'critical' },
  { ts: mTs(32), u: 'admin.root',  ev: 'Security Alert',       dv: 'System', dt: 'Brute-force attempt blocked',                    sv: 'critical' },
]

export default function Home() {
  // ── Auth state ──────────────────────────────────────────────────────────────
  const [isLoggedIn,  setIsLoggedIn]  = useState(false)
  const [currentUser, setCurrentUser] = useState('admin.root')

  // ── Navigation state ────────────────────────────────────────────────────────
  const [activePage,  setActivePage]  = useState<PageName>('dashboard')
  const [activeDivId, setActiveDivId] = useState<string | null>(null)

  // ── Data state ──────────────────────────────────────────────────────────────
  const [divisions, setDivisions] = useState<Division[]>([])
  const [logs,      setLogs]      = useState<LogEntry[]>(INITIAL_LOGS)

  // ── Session timer ───────────────────────────────────────────────────────────
  const [sessionTime, setSessionTime] = useState('00:00:00')
  const [sessionStart] = useState(Date.now())

  useEffect(() => {
    const timer = setInterval(() => {
      const s = Math.floor((Date.now() - sessionStart) / 1000)
      const h = String(Math.floor(s / 3600)).padStart(2, '0')
      const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
      const sc = String(s % 60).padStart(2, '0')
      setSessionTime(`${h}:${m}:${sc}`)
    }, 1000)
    return () => clearInterval(timer)
  }, [sessionStart])

  // ── Load saved data from localStorage on mount ──────────────────────────────
  useEffect(() => {
    try {
      const savedDivs = localStorage.getItem('sentinel_divs')
      const savedLogs = localStorage.getItem('sentinel_logs')
      if (savedDivs) setDivisions(JSON.parse(savedDivs))
      if (savedLogs) setLogs(JSON.parse(savedLogs))
    } catch {}
  }, [])

  // ── Save to localStorage whenever data changes ───────────────────────────────
  useEffect(() => {
    try {
      localStorage.setItem('sentinel_divs', JSON.stringify(divisions))
      localStorage.setItem('sentinel_logs', JSON.stringify(logs))
    } catch {}
  }, [divisions, logs])

  // ── Log helper — adds a new log entry at the top ─────────────────────────────
  const addLog = (ev: string, u: string, dv: string, dt: string, sv: string) => {
    setLogs(prev => [{ ts: new Date().toLocaleString(), u, ev, dv, dt, sv }, ...prev])
  }

  // ── Auth handlers ────────────────────────────────────────────────────────────
  const handleLogin = (name: string) => {
    setCurrentUser(name)
    setIsLoggedIn(true)
    addLog('Login', name, 'System', 'User authenticated via sign in', 'success')
  }

  const handleLogout = () => {
    addLog('Logout', currentUser, 'System', 'Session ended by user', 'info')
    setIsLoggedIn(false)
    setActivePage('dashboard')
  }

  // ── Navigation handler ────────────────────────────────────────────────────────
  const navigate = (page: PageName, divId?: string) => {
    setActivePage(page)
    if (divId) setActiveDivId(divId)
    if (page !== 'detail') setActiveDivId(null)
  }

  // ── Division CRUD ─────────────────────────────────────────────────────────────
  const createDivision = (name: string, user: string, desc: string) => {
    const newDiv: Division = {
      id: uid(), name, user, desc, files: [],
      createdAt: new Date().toLocaleString()
    }
    setDivisions(prev => [...prev, newDiv])
    addLog('Division Created', currentUser, name, `${name} division created`, 'info')
  }

  const deleteDivision = (divId: string) => {
    const div = divisions.find(d => d.id === divId)
    if (!div) return
    setDivisions(prev => prev.filter(d => d.id !== divId))
    addLog('Division Deleted', currentUser, div.name, `Division and ${div.files.length} file(s) deleted`, 'high')
    if (activePage === 'detail' && activeDivId === divId) {
      navigate('divisions')
    }
  }

  // ── File CRUD ─────────────────────────────────────────────────────────────────
  const addFileToDivision = (divId: string, file: FileEntry) => {
    setDivisions(prev =>
      prev.map(d => d.id === divId ? { ...d, files: [...d.files, file] } : d)
    )
    const div = divisions.find(d => d.id === divId)
    addLog('File Upload', currentUser, div?.name || divId, `${file.name} - Sensitivity: ${file.sens}`, file.sens === 'Critical' || file.sens === 'High' ? 'high' : 'info')
  }

  const deleteFile = (divId: string, fileId: string) => {
    const div = divisions.find(d => d.id === divId)
    const file = div?.files.find(f => f.id === fileId)
    if (!file) return
    setDivisions(prev =>
      prev.map(d => d.id === divId ? { ...d, files: d.files.filter(f => f.id !== fileId) } : d)
    )
    addLog('File Deleted', currentUser, div?.name || divId, `${file.name} deleted from division`, 'high')
  }

  // ── Get active division object ─────────────────────────────────────────────────
  const activeDiv = activeDivId ? divisions.find(d => d.id === activeDivId) || null : null

  // ── Render the correct page ────────────────────────────────────────────────────
  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard divisions={divisions} logs={logs} onNavigate={navigate} onCreateDivision={createDivision} />
      case 'divisions':
        return <DivisionsPage divisions={divisions} onOpenDiv={(id) => navigate('detail', id)} onDeleteDiv={deleteDivision} onCreateDivision={createDivision} />
      case 'detail':
        return activeDiv
          ? <DivisionDetail division={activeDiv} currentUser={currentUser} onBack={() => navigate('divisions')} onAddFile={addFileToDivision} onDeleteFile={deleteFile} addLog={addLog} />
          : <DivisionsPage divisions={divisions} onOpenDiv={(id) => navigate('detail', id)} onDeleteDiv={deleteDivision} onCreateDivision={createDivision} />
      case 'logs':
        return <LogInfo logs={logs} />
      case 'pdpa':
        return <AboutPDPA />
      default:
        return <Dashboard divisions={divisions} logs={logs} onNavigate={navigate} onCreateDivision={createDivision} />
    }
  }

  // ── Show auth screen if not logged in ──────────────────────────────────────────
  if (!isLoggedIn) {
    return <AuthScreen onLogin={handleLogin} />
  }

  return (
    <>
      {/* Subtle watermark overlay — matches the original demo */}
      <div className="wm" />
      <div className="wmt">SENTINEL CONFIDENTIAL</div>

      <div id="app">
        <Sidebar
          activePage={activePage}
          activeDivId={activeDivId}
          divisions={divisions}
          currentUser={currentUser}
          sessionTime={sessionTime}
          onNavigate={navigate}
          onLogout={handleLogout}
        />

        <main id="main">
          <div key={activePage + activeDivId} className="pg page-enter">
            {renderPage()}
          </div>
        </main>
      </div>
    </>
  )
}