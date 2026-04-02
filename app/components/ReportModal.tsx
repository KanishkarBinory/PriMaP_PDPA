'use client'

// ReportModal.tsx
// The analytics report popup — shows when user clicks "Report" on a file.
// If the file was analyzed by the FastAPI backend, shows real AI data.
// Otherwise shows simulated PII detection data.

import type { FileEntry } from '../page'

interface ReportModalProps {
  file:           FileEntry
  divisionName:   string
  divisionOwner:  string
  onClose:        () => void
}

export default function ReportModal({ file, divisionName, divisionOwner, onClose }: ReportModalProps) {
  const sensColor = (s: string) => ({ Critical: '#ef4444', High: '#f59e0b', Medium: '#eab308', Low: '#22c55e' } as Record<string,string>)[s] || '#22c55e'
  const riskScore = ({ Low: 15, Medium: 42, High: 72, Critical: 95 } as Record<string,number>)[file.sens] || 50
  const comp      = 100 - riskScore
  const enc       = file.sens === 'Critical' || file.sens === 'High'
  const access    = ({ Low: 'All staff', Medium: 'Department staff', High: 'Authorised only', Critical: 'Executive only' } as Record<string,string>)[file.sens]
  const retention = ({ Low: '5 years',  Medium: '7 years',          High: '10 years',        Critical: 'Indefinite'    } as Record<string,string>)[file.sens]
  const sc = sensColor(file.sens)
  const segColors = ['#22c55e', '#eab308', '#f59e0b', '#ef4444']
  const segThresh = [20, 40, 60, 80]

  const pii = file.pii
  const hasRealAnalysis = !!file.analysisResult

  const bBar = (label: string, val: string, color: string, pct: number) => (
    <div className="rptr" style={{ display: 'block', padding: '6px 0', borderBottom: '1px dashed var(--brd)' }}>
      <div className="rptbl"><span>{label}</span><span style={{ color }}>{val}</span></div>
      <div className="rptbb"><div className="rptbf" style={{ width: `${pct}%`, background: color }} /></div>
    </div>
  )

  const bRow = (label: string, val: string, color?: string) => (
    <div className="rptr" key={label}>
      <span className="rptl">{label}</span>
      <span className="rptv" style={color ? { color } : {}}>{val}</span>
    </div>
  )

  const checklist = [
    [true,  'File scanned and classified'],
    [true,  'Sensitivity assigned per PDPA'],
    [!enc,  enc ? 'Encryption strongly recommended' : 'Encryption not required'],
    [file.threats === 0, file.threats === 0 ? 'No threats detected' : `${file.threats} threat(s) need attention`],
    [true,  'Access control applied'],
    [file.sens !== 'Critical', file.sens === 'Critical' ? 'Manual approval required' : 'Standard retention active'],
  ]

  return (
    <div className="overlay active" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="mbox rpt">
        <div className="mhdr">
          <span className="mttl">Analytics Report</span>
          <button className="mcls" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="mbody">

          {/* Header row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid var(--brd)' }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={sc} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
            <div>
              <p style={{ color: 'var(--tx)', fontWeight: 600, fontSize: 13 }}>Analytics Report</p>
              <p style={{ color: 'var(--tx3)', fontSize: 10 }}>{new Date().toLocaleString()} | {file.name}</p>
            </div>
            <span className="badge" style={{ marginLeft: 'auto', background: sc+'22', color: sc, border: `1px solid ${sc}` }}>{file.sens}</span>
          </div>

          {/* If real backend analysis is available, show it */}
          {hasRealAnalysis && file.analysisResult && (
            <>
              <div className="rpts">
                <h3>AI Analysis Summary</h3>
                <div style={{ fontSize: 11, color: 'var(--tx2)', lineHeight: 1.7, padding: '8px 0', borderBottom: '1px dashed var(--brd)' }}>
                  {file.analysisResult.summary}
                </div>
                {file.analysisResult.data_breach_alert && (
                  <div style={{ marginTop: 10, padding: '10px 12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', fontSize: 11 }}>
                    ⚠️ {file.analysisResult.data_breach_alert}
                  </div>
                )}
              </div>

              <div className="rpts">
                <h3>Top Findings</h3>
                {file.analysisResult.top_findings.map((f, i) => (
                  <div key={i} className="rptr">
                    <span className="rptl" style={{ textTransform: 'capitalize' }}>{f.entity_type} ({f.category})</span>
                    <span className="rptv" style={{ color: f.context_confidence_percent > 70 ? '#ef4444' : '#f59e0b' }}>
                      {f.occurrences}× — {f.context_confidence_percent}% confidence
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* File information */}
          <div className="rpts">
            <h3>File Information</h3>
            {bRow('Name',     file.name)}
            {bRow('Type',     file.type)}
            {bRow('Size',     file.size)}
            {bRow('Division', divisionName)}
            {bRow('Owner',    divisionOwner)}
            {bRow('Uploaded', file.scannedAt)}
          </div>

          {/* Risk assessment */}
          <div className="rpts">
            <h3>Risk Assessment</h3>
            {bBar('Risk Score',       `${riskScore}/100`, sc,       riskScore)}
            {bBar('PDPA Compliance',  `${comp}%`,         '#22c55e', comp)}
            {bBar('Data Integrity',   file.threats === 0 ? '100%' : '67%', '#3b82f6', file.threats === 0 ? 100 : 67)}
            <p style={{ fontSize: 9, color: 'var(--tx3)', marginTop: 8, marginBottom: 4 }}>Risk Level</p>
            <div className="rsegs">
              {segColors.map((c, i) => (
                <div key={i} className="rseg" style={{ background: riskScore > segThresh[i] ? c : '#1e293b' }} />
              ))}
            </div>
          </div>

          {/* Security findings */}
          <div className="rpts">
            <h3>Security Findings</h3>
            {bRow('Threats',       file.threats === 0 ? 'None' : `${file.threats} found`, file.threats === 0 ? '#22c55e' : '#ef4444')}
            {bRow('Encryption',    enc ? 'YES - Mandatory' : 'Not Required', enc ? '#f59e0b' : '#22c55e')}
            {bRow('Access',        access)}
            {bRow('Audit Logging', 'Active', '#22c55e')}
            {bRow('Retention',     retention)}
          </div>

          {/* PII Detection section */}
          {pii && (
            <div className="rpts">
              <h3>PII Detection Results</h3>
              <p style={{ fontSize: 10, color: 'var(--tx3)', marginBottom: 10 }}>
                Automated scan detected the following personally identifiable information:
              </p>
              <div className="pii-grid">
                {[
                  ['Personal Name', pii.personalName, 60],
                  ['NIC Number',    pii.nicNo,         10],
                  ['Bank Account',  pii.bankAccount,    20],
                  ['Occupation',    pii.occupation,     20],
                  ['Birth Cert',    pii.birthCert,      30],
                  ['Passport',      pii.passport,       20],
                  ['TIN Number',    pii.tin,            20],
                  ['Blood Group',   pii.bloodGroup,     20],
                  ['Education Cert',pii.eduCert,        30],
                  ['Police Report', pii.policeReport,   20],
                ].map(([label, val, max]) => (
                  <div className="pii-item" key={label as string}>
                    <div>
                      <div className="pii-label">{label}</div>
                      <div className="pii-value">{val}</div>
                    </div>
                    <div className="pii-count">/ {max}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Data Classification Severity Levels */}
          <div className="rpts">
            <h3>Data Classification - Severity Levels</h3>
            <table className="severity-table">
              <thead>
                <tr><th>Data Type</th><th>Weight</th><th>Severity Score</th></tr>
              </thead>
              <tbody>
                {[
                  ['NIC',           30, 'High',     'score-high'],
                  ['Passport',      30, 'High',     'score-high'],
                  ['Blood Group',   40, 'Critical', 'score-critical'],
                  ['Personal Name', 10, 'Medium',   'score-medium'],
                  ['Bank Account',  25, 'High',     'score-high'],
                  ['TIN Number',    20, 'Medium',   'score-medium'],
                ].map(([dt, w, sev, cls]) => (
                  <tr key={dt as string}>
                    <td>{dt}</td>
                    <td><span className="weight-badge">{w}</span></td>
                    <td className={cls as string}>{sev}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Severity banner for high-risk files */}
          {(file.sens === 'High' || file.sens === 'Critical') && (
            <div className="severity-banner">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              <div className="severity-banner-text">
                <div className="severity-banner-label">Overall Risk Assessment</div>
                <div className="severity-banner-value">{file.sens} — Immediate Action Required</div>
              </div>
            </div>
          )}

          {/* PDPA Compliance checklist */}
          <div className="rpts" style={{ marginTop: 16 }}>
            <h3>PDPA Compliance Checklist</h3>
            {checklist.map(([ok, text], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: '1px dashed var(--brd)' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={ok ? '#22c55e' : '#f59e0b'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  {ok ? <polyline points="20 6 9 17 4 12"/> : <><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/></>}
                </svg>
                <span style={{ fontSize: 11, color: ok ? 'var(--tx2)' : '#f59e0b' }}>{text as string}</span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  )
}