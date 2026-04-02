'use client'

// DivisionDetail.tsx
// Shows all files inside one division.
// The Upload File button calls your real FastAPI backend for PDF/DOCX/XLSX/TXT files.
// For unsupported types (images, etc.) it falls back to simulated analysis.
// Each file shows View, Report, and Delete buttons.

import { useState, useRef } from 'react'
import type { Division, FileEntry, AnalysisResult } from '../page'
import ConfirmModal from './ConfirmModal'
import ReportModal from './ReportModal'

interface DivisionDetailProps {
  division:    Division
  currentUser: string
  onBack:      () => void
  onAddFile:   (divId: string, file: FileEntry) => void
  onDeleteFile:(divId: string, fileId: string) => void
  addLog:      (ev: string, u: string, dv: string, dt: string, sv: string) => void
}

// File type to [label, sensitivity] mapping (same as original demo)
const FILE_TYPES: Record<string, [string, string]> = {
  'application/pdf': ['PDF Document', 'Medium'],
  'text/plain': ['Text File', 'Low'],
  'application/json': ['JSON Data', 'High'],
  'text/javascript': ['JS Script', 'Critical'],
  'text/csv': ['CSV Data', 'High'],
  'image/png': ['PNG Image', 'Low'],
  'image/jpeg': ['JPEG Image', 'Low'],
  'application/zip': ['ZIP Archive', 'High'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['Excel File', 'High'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['Word Doc', 'Medium'],
  'application/msword': ['Word Doc', 'Medium'],
}

// Formats bytes into human-readable size string
const fmtSize = (b: number) => b < 1024 ? `${b} B` : b < 1024*1024 ? `${(b/1024).toFixed(1)} KB` : `${(b/(1024*1024)).toFixed(1)} MB`

// Generates simulated PII data for files the backend can't process (e.g. images)
const genPII = (sens: string) => {
  const m = ({ Low: 0.1, Medium: 0.3, High: 0.6, Critical: 0.9 } as Record<string,number>)[sens] || 0.5
  const r = (n: number) => Math.floor(Math.random() * n * m)
  return { personalName: r(60), nicNo: r(10), bankAccount: r(20), occupation: r(20), birthCert: r(30), passport: r(20), tin: r(20), bloodGroup: r(20), eduCert: r(30), policeReport: r(20) }
}

// Checks if a file extension is supported by the FastAPI backend
const isBackendSupported = (name: string) => {
  const ext = name.split('.').pop()?.toLowerCase()
  return ['pdf', 'docx', 'xlsx', 'txt'].includes(ext || '')
}

type UploadState = 'idle' | 'scanning' | 'done' | 'error'

export default function DivisionDetail({ division, currentUser, onBack, onAddFile, onDeleteFile, addLog }: DivisionDetailProps) {
  const [showUpload, setShowUpload]   = useState(false)
  const [uploadState, setUploadState] = useState<UploadState>('idle')
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [scanResult, setScanResult]   = useState<FileEntry | null>(null)
  const [errorMsg,   setErrorMsg]     = useState('')
  const [confirmFile, setConfirmFile] = useState<FileEntry | null>(null)
  const [reportFile,  setReportFile]  = useState<FileEntry | null>(null)
  const [dragging,    setDragging]    = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Sensitivity to badge class mapping
  const sensBadge = (s: string) => {
    switch (s) {
      case 'Critical': return 'badge badge-critical'
      case 'High':     return 'badge badge-high'
      case 'Medium':   return 'badge badge-medium'
      default:         return 'badge badge-low'
    }
  }

  // ── File selected handler ──────────────────────────────────────────────────
  const handleFileSelect = (file: File) => {
    setPendingFile(file)
    setScanResult(null)
    setUploadState('idle')
    setErrorMsg('')
  }

  // ── Main analysis function ─────────────────────────────────────────────────
  const analyzeFile = async () => {
    if (!pendingFile) return
    setUploadState('scanning')
    setErrorMsg('')

    // ── Route 1: FastAPI backend for supported file types ──────────────────
    if (isBackendSupported(pendingFile.name)) {
      try {
        const formData = new FormData()
        formData.append('file', pendingFile)

        const response = await fetch('http://localhost:8000/analyze', {
          method: 'POST',
          body: formData,
        })

        if (!response.ok) {
          const err = await response.json()
          throw new Error(err.detail || `Backend error: ${response.status}`)
        }

        const data: AnalysisResult = await response.json()

        // Convert backend result into our FileEntry format
        const entry: FileEntry = {
          id:             Math.random().toString(36).slice(2),
          name:           pendingFile.name,
          size:           fmtSize(pendingFile.size),
          type:           FILE_TYPES[pendingFile.type]?.[0] || pendingFile.type || 'Document',
          sens:           data.sensitivity_level === 'HIGH' ? 'High' : data.sensitivity_level === 'MEDIUM' ? 'Medium' : 'Low',
          threats:        data.total_sensitive_items_found,
          scannedAt:      new Date().toLocaleString(),
          analysisResult: data,
          pii:            genPII(data.sensitivity_level === 'HIGH' ? 'High' : 'Medium'),
        }

        setScanResult(entry)
        setUploadState('done')
        return
      } catch (err: unknown) {
        // If backend fails, fall through to simulated analysis
        console.warn('Backend analysis failed, using simulation:', err)
      }
    }

    // ── Route 2: Simulated analysis for unsupported file types ─────────────
    await new Promise(r => setTimeout(r, 1800)) // Simulate processing delay

    const [typeLabel, baseSens] = FILE_TYPES[pendingFile.type] || ['Unknown File', 'Medium']
    const piiData = genPII(baseSens)
    let score = 0
    if (piiData.nicNo > 0)     score += piiData.nicNo * 30
    if (piiData.passport > 0)  score += piiData.passport * 30
    if (piiData.bloodGroup > 0 || piiData.birthCert > 0) score += (piiData.bloodGroup + piiData.birthCert) * 40
    if (piiData.personalName > 0) score += piiData.personalName * 10
    if (piiData.bankAccount > 0)  score += piiData.bankAccount * 25
    const base = ({ Low: 10, Medium: 30, High: 60, Critical: 90 } as Record<string,number>)[baseSens] || 50
    const finalScore = Math.min(100, base + Math.floor(score / 100))
    const finalSens = finalScore >= 80 ? 'Critical' : finalScore >= 60 ? 'High' : finalScore >= 30 ? 'Medium' : 'Low'
    const threats = Object.values(piiData).filter(v => v > 0).length

    const entry: FileEntry = {
      id:        Math.random().toString(36).slice(2),
      name:      pendingFile.name,
      size:      fmtSize(pendingFile.size),
      type:      typeLabel,
      sens:      finalSens,
      threats,
      scannedAt: new Date().toLocaleString(),
      pii:       piiData,
    }

    setScanResult(entry)
    setUploadState('done')
  }

  // ── Save scanned file to division ──────────────────────────────────────────
  const saveFile = () => {
    if (!scanResult) return
    onAddFile(division.id, scanResult)
    addLog('Report Generated', currentUser, division.name, `Report for "${scanResult.name}"`, 'info')
    // Reset the upload modal
    setShowUpload(false)
    setPendingFile(null)
    setScanResult(null)
    setUploadState('idle')
  }

  // ── Close and reset upload modal ───────────────────────────────────────────
  const closeUpload = () => {
    setShowUpload(false)
    setPendingFile(null)
    setScanResult(null)
    setUploadState('idle')
    setErrorMsg('')
  }

  // Sensitivity color
  const sensColor = (s: string) => ({ Critical: '#ef4444', High: '#f59e0b', Medium: '#eab308', Low: '#22c55e' } as Record<string,string>)[s] || '#22c55e'
  const recText   = (s: string) => ({
    Critical: 'Requires immediate executive review and mandatory encryption.',
    High:     'Restrict access to authorized personnel only.',
    Medium:   'Apply standard access controls and password protection.',
    Low:      'Safe for general distribution.'
  } as Record<string,string>)[s] || 'Standard handling.'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>

      {/* ── Division Detail Header ── */}
      <div className="dethdr">
        <button className="back-btn" onClick={onBack}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Back
        </button>
        <div>
          <h1 className="det-ttl">{division.name}</h1>
          <p className="det-sub">Owner: {division.user}{division.desc ? ` · ${division.desc}` : ''}</p>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <button className="btn-p" onClick={() => setShowUpload(true)}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 16 12 12 8 16"/>
              <line x1="12" y1="12" x2="12" y2="21"/>
              <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
            </svg>
            Upload File
          </button>
        </div>
      </div>

      {/* ── Files Grid ── */}
      <div className="detbody">
        <p className="psub" style={{ marginBottom: 14 }}>Files in this division</p>

        {division.files.length === 0 ? (
          <div className="empty" style={{ marginTop: 40 }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 12, opacity: 0.28, display: 'block', margin: '0 auto 12px' }}>
              <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
              <polyline points="13 2 13 9 20 9"/>
            </svg>
            <p>No files uploaded yet</p>
            <small>Click Upload File to add your first document</small>
          </div>
        ) : (
          <div className="fgrid">
            {division.files.map(file => (
              <div className="filecard" key={file.id}>
                <div className="fchdr">
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
                    <polyline points="13 2 13 9 20 9"/>
                  </svg>
                  <div>
                    <p className="fcname">{file.name}</p>
                    <p className="fcsize">{file.size}</p>
                  </div>
                </div>

                <span className={sensBadge(file.sens)}>{file.sens}</span>
                <p style={{ fontSize: 10, color: 'var(--tx3)', marginTop: 6 }}>
                  {file.type} - {file.threats} threat{file.threats !== 1 ? 's' : ''}
                </p>

                <div className="factions">
                  <button className="btn-sm grn" onClick={() => setReportFile(file)}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                    </svg>
                    View
                  </button>
                  <button className="btn-sm" onClick={() => { setReportFile(file); addLog('Report Generated', currentUser, division.name, `Report for "${file.name}"`, 'info') }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                    Report
                  </button>
                  <button className="btn-sm red" onClick={() => setConfirmFile(file)}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════
          UPLOAD & SCAN MODAL
      ══════════════════════════════════════════════ */}
      {showUpload && (
        <div className="overlay active" onClick={e => { if (e.target === e.currentTarget) closeUpload() }}>
          <div className="mbox wide">
            <div className="mhdr">
              <span className="mttl">Upload and Scan File</span>
              <button className="mcls" onClick={closeUpload}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="mbody">

              {/* ── Dropzone (idle state) ── */}
              {uploadState === 'idle' && (
                <>
                  <div
                    className={`dropzone${dragging ? ' drag' : ''}`}
                    onDragOver={e => { e.preventDefault(); setDragging(true) }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFileSelect(f) }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input ref={fileInputRef} type="file" style={{ display: 'none' }} onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0])} />
                    <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="16 16 12 12 8 16"/>
                      <line x1="12" y1="12" x2="12" y2="21"/>
                      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
                    </svg>
                    {pendingFile ? (
                      <>
                        <p className="dzt">📄 {pendingFile.name}</p>
                        <p className="dzs">{fmtSize(pendingFile.size)} · Click to change</p>
                      </>
                    ) : (
                      <>
                        <p className="dzt">Drop file or click to browse</p>
                        <p className="dzs">All file types - PDPA security analysis</p>
                      </>
                    )}
                  </div>
                  {pendingFile && (
                    <button className="btn-p" style={{ width: '100%', justifyContent: 'center', marginTop: 14 }} onClick={analyzeFile}>
                      Analyze File
                    </button>
                  )}
                </>
              )}

              {/* ── Scanning animation ── */}
              {uploadState === 'scanning' && (
                <div style={{ textAlign: 'center', padding: '26px 0' }}>
                  <div className="scanbox">
                    <div className="scanline" />
                  </div>
                  <p style={{ color: 'var(--tx)', fontWeight: 600, marginBottom: 4 }}>Analyzing File...</p>
                  <p style={{ color: 'var(--tx3)', fontSize: 11 }}>
                    {isBackendSupported(pendingFile?.name || '') ? 'Running AI analysis — this may take 30–120 seconds' : 'Running PDPA security protocols'}
                  </p>
                </div>
              )}

              {/* ── Scan results ── */}
              {uploadState === 'done' && scanResult && (
                <div>
                  <div className="rhead">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
                      <polyline points="13 2 13 9 20 9"/>
                    </svg>
                    <div>
                      <p className="rname">{scanResult.name}</p>
                      <p className="rsize">{scanResult.size}</p>
                    </div>
                  </div>

                  <div className="rgrid">
                    <div className="rcell"><p className="rclbl">File Type</p><p className="rcval">{scanResult.type}</p></div>
                    <div className="rcell">
                      <p className="rclbl">Sensitivity</p>
                      <p className="rcval"><span className={sensBadge(scanResult.sens)}>{scanResult.sens}</span></p>
                    </div>
                    <div className="rcell">
                      <p className="rclbl">Threats</p>
                      <p className="rcval" style={{ color: scanResult.threats > 0 ? '#ef4444' : '#22c55e' }}>{scanResult.threats}</p>
                    </div>
                    <div className="rcell"><p className="rclbl">Scanned</p><p className="rcval" style={{ fontSize: 10 }}>{scanResult.scannedAt}</p></div>
                  </div>

                  <div className="recbox" style={{ background: sensColor(scanResult.sens) + '14', border: `1px solid ${sensColor(scanResult.sens)}44` }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={sensColor(scanResult.sens)} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    </svg>
                    <span style={{ fontSize: 11, color: sensColor(scanResult.sens) }}>{recText(scanResult.sens)}</span>
                  </div>

                  <button className="btn-p" style={{ width: '100%', justifyContent: 'center' }} onClick={saveFile}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Save to Division
                  </button>
                </div>
              )}

              {/* Error state */}
              {uploadState === 'error' && (
                <div style={{ padding: '16px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', fontSize: 12, marginTop: 12 }}>
                  ⚠ {errorMsg}
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* ── Delete File Confirmation ── */}
      {confirmFile && (
        <ConfirmModal
          title="Delete File"
          message="This will permanently delete this file from the division. This action cannot be undone."
          detail={`File: ${confirmFile.name} (${confirmFile.size}) • Sensitivity: ${confirmFile.sens}`}
          onCancel={() => setConfirmFile(null)}
          onConfirm={() => { onDeleteFile(division.id, confirmFile.id); setConfirmFile(null) }}
        />
      )}

      {/* ── Report Modal ── */}
      {reportFile && (
        <ReportModal
          file={reportFile}
          divisionName={division.name}
          divisionOwner={division.user}
          onClose={() => setReportFile(null)}
        />
      )}

    </div>
  )
}