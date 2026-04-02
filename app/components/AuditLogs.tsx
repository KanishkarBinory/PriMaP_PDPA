'use client'
import { useState, useEffect } from 'react'
interface AuditLogEntry { id: number; timestamp: string; filename: string; file_type: string; risk_score: number; sensitivity_level: string; total_findings: number; breach_alert: string; processing_time: number }

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([])
  const [filtered, setFiltered] = useState<AuditLogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('http://localhost:8000/audit-logs').then(r=>r.json()).then(d=>{setLogs(d.logs||[]);setFiltered(d.logs||[]);setLoading(false)}).catch(()=>{setError('Cannot connect to backend.');setLoading(false)})
  }, [])

  useEffect(() => {
    let r = [...logs]
    if (activeFilter !== 'ALL') r = r.filter(l => l.sensitivity_level === activeFilter)
    if (search.trim()) r = r.filter(l => l.filename.toLowerCase().includes(search.toLowerCase()))
    setFiltered(r)
  }, [activeFilter, search, logs])

  const getBadgeClass = (level: string) => { switch(level?.toUpperCase()) { case 'HIGH': return 'badge badge-high'; case 'MEDIUM': return 'badge badge-medium'; case 'LOW': return 'badge badge-low'; default: return 'badge badge-info' } }
  const formatTime = (ts: string) => { try { return new Date(ts).toLocaleString() } catch { return ts } }
  const total=logs.length; const high=logs.filter(l=>l.sensitivity_level==='HIGH').length; const medium=logs.filter(l=>l.sensitivity_level==='MEDIUM').length; const low=logs.filter(l=>l.sensitivity_level==='LOW').length; const breaches=logs.filter(l=>l.breach_alert&&l.breach_alert.length>0).length

  return (
    <div className="pw">
      <div className="topbar"><div><h1 className="ptitle">Audit Logs</h1><p className="psub">Complete analysis history · SQLite audit database</p></div></div>
      {loading && <div style={{color:'var(--tx3)',fontSize:12,padding:'40px 0',textAlign:'center'}}><span style={{display:'inline-block',width:16,height:16,borderRadius:'50%',border:'2px solid var(--blue)',borderTopColor:'transparent',animation:'spin 0.8s linear infinite',marginRight:8,verticalAlign:'middle'}}/>Loading audit logs...</div>}
      {error && <div style={{padding:'14px 18px',background:'rgba(239,68,68,0.08)',border:'1px solid rgba(239,68,68,0.3)',borderRadius:10,color:'#ef4444',fontSize:12,marginBottom:16}}>⚠ {error}</div>}
      {!loading && !error && <>
        <div className="lsumrow">
          {[{label:'Total Documents',value:total,color:'var(--tx)'},{label:'High Risk',value:high,color:'#ef4444'},{label:'Medium Risk',value:medium,color:'#f59e0b'},{label:'Low Risk',value:low,color:'#22c55e'},{label:'Breach Alerts',value:breaches,color:'#ef4444'}].map(s=>(
            <div className="lsumc" key={s.label}><div className="lsumt">{s.label}</div><div className="lsumv" style={{color:s.color}}>{s.value}</div></div>
          ))}
        </div>
        <div style={{display:'flex',gap:10,marginBottom:14,flexWrap:'wrap',alignItems:'center'}}>
          <div className="lfilterrow" style={{marginBottom:0}}>
            {['ALL','HIGH','MEDIUM','LOW'].map(f=><button key={f} className={`fbtn${activeFilter===f?' active':''}`} onClick={()=>setActiveFilter(f)}>{f}</button>)}
          </div>
          <input type="text" placeholder="Search by filename..." value={search} onChange={e=>setSearch(e.target.value)} style={{padding:'5px 12px',background:'var(--bg2)',border:'1px solid var(--brd2)',borderRadius:5,color:'var(--tx)',fontSize:11,outline:'none',minWidth:180}}/>
          <span style={{fontSize:10,color:'var(--tx3)',marginLeft:'auto'}}>{filtered.length} of {total} records</span>
        </div>
        <div style={{background:'linear-gradient(135deg,var(--bg2),var(--bg3))',border:'1px solid var(--brd)',borderRadius:12,overflow:'hidden'}}>
          {filtered.length===0 ? <div style={{padding:'50px 20px',textAlign:'center'}}><div style={{fontSize:36,marginBottom:12,opacity:0.3}}>📋</div><p style={{color:'var(--tx3)',fontSize:12}}>No records found</p><small style={{color:'var(--tx3)',fontSize:10}}>{logs.length===0?'Upload and analyze a document to create the first record':'Try a different filter'}</small></div>
          : <table className="ltbl"><thead><tr><th>#</th><th>Filename</th><th>Type</th><th>Risk Score</th><th>Sensitivity</th><th>Findings</th><th>Breach Alert</th><th>Process Time</th><th>Timestamp</th></tr></thead><tbody>
            {filtered.map(log=>(
              <tr key={log.id}>
                <td style={{color:'var(--tx3)',fontSize:10}}>{log.id}</td>
                <td style={{maxWidth:180}}><div style={{color:'var(--tx)',fontWeight:600,fontSize:11,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{log.filename}</div></td>
                <td><span style={{padding:'2px 7px',borderRadius:4,background:'rgba(59,130,246,0.1)',color:'#93c5fd',fontSize:9,fontWeight:700}}>{log.file_type?.replace('.','').toUpperCase()}</span></td>
                <td><span style={{fontFamily:'Orbitron,sans-serif',fontSize:13,fontWeight:700,color:log.risk_score>=75?'#ef4444':log.risk_score>=40?'#f59e0b':'#22c55e'}}>{log.risk_score}</span></td>
                <td><span className={getBadgeClass(log.sensitivity_level)}>{log.sensitivity_level}</span></td>
                <td style={{color:'var(--tx)'}}>{log.total_findings}</td>
                <td>{log.breach_alert?<span className="badge badge-high">⚠ ALERT</span>:<span style={{color:'var(--tx3)',fontSize:10}}>—</span>}</td>
                <td style={{fontSize:10,color:'var(--tx3)'}}>{log.processing_time}s</td>
                <td style={{fontSize:10}}>{formatTime(log.timestamp)}</td>
              </tr>
            ))}
          </tbody></table>}
        </div>
      </>}
    </div>
  )
}
