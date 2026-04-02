'use client'
import { useState, useRef } from 'react'
interface Finding { entity_type: string; category: string; matched_text: string; base_score: number; context_confidence_percent: number; adjusted_score: number; occurrences: number; context_snippet: string }
interface CategoryBreakdown { [category: string]: { highest_score: number; total_count: number; entity_types: string[] } }
interface AnalysisResult { status: string; filename: string; processing_time_seconds: number; risk_score: number; sensitivity_level: string; color_code: string; summary: string; data_breach_alert: string | null; recommendations: string[]; category_breakdown: CategoryBreakdown; top_findings: Finding[]; total_sensitive_items_found: number }
type ScanState = 'idle' | 'dragging' | 'uploading' | 'scanning' | 'done' | 'error'

export default function DocumentScanner() {
  const [scanState, setScanState] = useState<ScanState>('idle')
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [expandedFinding, setExpandedFinding] = useState<number | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (file: File) => {
    const allowed = ['.pdf', '.docx', '.xlsx', '.txt']
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    if (!allowed.includes(ext)) { setErrorMsg(`File type "${ext}" is not supported.`); setScanState('error'); return }
    if (file.size > 10 * 1024 * 1024) { setErrorMsg('File too large. Max 10MB.'); setScanState('error'); return }
    setSelectedFile(file); setScanState('idle'); setResult(null); setErrorMsg('')
  }

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setScanState('dragging') }
  const handleDragLeave = () => { if (scanState === 'dragging') setScanState('idle') }
  const handleDrop = (e: React.DragEvent) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFileSelect(f) }

  const analyzeDocument = async () => {
    if (!selectedFile) return
    setScanState('uploading'); setResult(null); setErrorMsg('')
    const formData = new FormData()
    formData.append('file', selectedFile)
    await new Promise(r => setTimeout(r, 600))
    setScanState('scanning')
    try {
      const response = await fetch('http://localhost:8000/analyze', { method: 'POST', body: formData })
      if (!response.ok) { const e = await response.json(); throw new Error(e.detail || `Error ${response.status}`) }
      const data: AnalysisResult = await response.json()
      setResult(data); setScanState('done')
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Connection failed. Is the backend running?')
      setScanState('error')
    }
  }

  const resetScanner = () => { setScanState('idle'); setResult(null); setErrorMsg(''); setSelectedFile(null); setExpandedFinding(null) }
  const getBadgeClass = (level: string) => { switch (level?.toUpperCase()) { case 'HIGH': return 'badge badge-high'; case 'MEDIUM': return 'badge badge-medium'; case 'LOW': return 'badge badge-low'; default: return 'badge badge-info' } }
  const formatSize = (b: number) => b < 1024 ? b + ' B' : b < 1024*1024 ? (b/1024).toFixed(1)+' KB' : (b/(1024*1024)).toFixed(1)+' MB'
  const getFileIcon = (n: string) => { const e = n.split('.').pop()?.toLowerCase(); return e==='pdf'?'📕':e==='docx'?'📘':e==='xlsx'?'📗':'📄' }

  return (
    <div className="pw">
      <div className="topbar">
        <div><h1 className="ptitle">Document Scanner</h1><p className="psub">AI-powered sensitivity detection · Three-layer NLP analysis</p></div>
        {result && <button className="btn-o" onClick={resetScanner}>↺ &nbsp;New Scan</button>}
      </div>

      {(scanState === 'idle' || scanState === 'dragging' || scanState === 'error') && !result && (
        <div style={{maxWidth:620,margin:'0 auto'}}>
          <div className={`dropzone${scanState==='dragging'?' drag':''}`} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} onClick={() => fileInputRef.current?.click()}>
            <input ref={fileInputRef} type="file" accept=".pdf,.docx,.xlsx,.txt" style={{display:'none'}} onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0])} />
            <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>
            {selectedFile ? (<><p className="dzt">{getFileIcon(selectedFile.name)} {selectedFile.name}</p><p className="dzs">{formatSize(selectedFile.size)} · Click to change</p></>) : (<><p className="dzt">Drop file here or click to browse</p><p className="dzs">PDF · DOCX · XLSX · TXT &nbsp;·&nbsp; Max 10MB</p></>)}
          </div>
          {scanState === 'error' && <div style={{marginTop:12,padding:'12px 16px',background:'rgba(239,68,68,0.08)',border:'1px solid rgba(239,68,68,0.3)',borderRadius:8,color:'#ef4444',fontSize:12}}>⚠ {errorMsg}</div>}
          {selectedFile && scanState !== 'error' && <button className="btn-p" style={{width:'100%',justifyContent:'center',marginTop:16}} onClick={analyzeDocument}>🔍 &nbsp;Analyze Document</button>}
          <div style={{display:'flex',gap:20,marginTop:20,flexWrap:'wrap',padding:'14px 18px',background:'rgba(59,130,246,0.04)',border:'1px solid rgba(59,130,246,0.12)',borderRadius:10}}>
            {[{icon:'🔒',label:'Layer 1',desc:'Regex pattern detection'},{icon:'🧠',label:'Layer 2',desc:'NLP context analysis'},{icon:'📊',label:'Layer 3',desc:'Risk score calculation'}].map(item => (
              <div key={item.label} style={{display:'flex',alignItems:'center',gap:8,flex:1,minWidth:150}}>
                <span style={{fontSize:18}}>{item.icon}</span>
                <div><div style={{fontSize:10,color:'var(--blue)',fontWeight:700}}>{item.label}</div><div style={{fontSize:10,color:'var(--tx3)'}}>{item.desc}</div></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(scanState === 'uploading' || scanState === 'scanning') && (
        <div style={{textAlign:'center',padding:'60px 20px',maxWidth:400,margin:'0 auto'}}>
          <div className="scanbox" style={{margin:'0 auto 20px'}}>
            <div className="scanline"/>
            <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:32}}>{selectedFile?getFileIcon(selectedFile.name):'📄'}</div>
          </div>
          <p style={{color:'var(--tx)',fontWeight:600,marginBottom:6,fontSize:14}}>{scanState==='uploading'?'Uploading document...':'Running AI analysis...'}</p>
          <p style={{color:'var(--tx3)',fontSize:11,marginBottom:20}}>{scanState==='uploading'?'Sending file to backend':'Running spaCy NER + BART context classification. This takes 15–120 seconds on CPU.'}</p>
          <div style={{display:'flex',flexDirection:'column',gap:8,textAlign:'left'}}>
            {[{label:'Layer 1 — Pattern matching',done:true},{label:'Layer 2 — NLP context analysis',done:scanState==='scanning'},{label:'Layer 3 — Risk score calculation',done:false}].map((step,i) => (
              <div key={i} style={{display:'flex',alignItems:'center',gap:10,padding:'8px 12px',background:step.done?'rgba(34,197,94,0.06)':'rgba(59,130,246,0.04)',border:`1px solid ${step.done?'rgba(34,197,94,0.2)':'rgba(59,130,246,0.1)'}`,borderRadius:6,fontSize:11,color:step.done?'#22c55e':'var(--tx3)'}}>
                {step.done?<span style={{color:'#22c55e'}}>✓</span>:<span style={{width:12,height:12,borderRadius:'50%',border:'2px solid var(--blue)',borderTopColor:'transparent',display:'inline-block',animation:'spin 0.8s linear infinite'}}/>}
                {step.label}
              </div>
            ))}
          </div>
        </div>
      )}

      {scanState === 'done' && result && (
        <div style={{animation:'fadeIn 0.3s ease'}}>
          {result.data_breach_alert && (
            <div style={{marginBottom:16,padding:'14px 18px',background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.4)',borderRadius:10,color:'#ef4444',fontSize:12,lineHeight:1.6,display:'flex',gap:12,alignItems:'flex-start'}}>
              <span style={{fontSize:20,flexShrink:0}}>⚠️</span>
              <div><strong style={{display:'block',marginBottom:4}}>POTENTIAL DATA BREACH ARTIFACT</strong>{result.data_breach_alert}</div>
            </div>
          )}
          <div style={{display:'grid',gridTemplateColumns:'200px 1fr',gap:16,marginBottom:16}}>
            <div style={{background:'linear-gradient(135deg,var(--bg2),var(--bg3))',border:`1px solid ${result.color_code}44`,borderRadius:12,padding:20,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:8,boxShadow:`0 0 30px ${result.color_code}18`}}>
              <div style={{position:'relative',width:110,height:110}}>
                <svg width="110" height="110" viewBox="0 0 110 110">
                  <circle cx="55" cy="55" r="46" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8"/>
                  <circle cx="55" cy="55" r="46" fill="none" stroke={result.color_code} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${2*Math.PI*46}`} strokeDashoffset={`${2*Math.PI*46*(1-result.risk_score/100)}`} transform="rotate(-90 55 55)" style={{transition:'stroke-dashoffset 1s ease'}}/>
                </svg>
                <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
                  <span style={{fontFamily:'Orbitron,sans-serif',fontSize:24,fontWeight:700,color:result.color_code}}>{result.risk_score}</span>
                  <span style={{fontSize:9,color:'var(--tx3)',letterSpacing:1}}>/ 100</span>
                </div>
              </div>
              <span className={getBadgeClass(result.sensitivity_level)} style={{fontSize:11,padding:'4px 12px'}}>{result.sensitivity_level}</span>
              <span style={{fontSize:9,color:'var(--tx3)'}}>{result.processing_time_seconds}s</span>
            </div>
            <div style={{background:'linear-gradient(135deg,var(--bg2),var(--bg3))',border:'1px solid var(--brd)',borderRadius:12,padding:20}}>
              <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:14,paddingBottom:12,borderBottom:'1px solid var(--brd)'}}>
                <span style={{fontSize:32}}>{getFileIcon(result.filename)}</span>
                <div><div style={{fontWeight:600,color:'var(--tx)',fontSize:13,marginBottom:2}}>{result.filename}</div><div style={{fontSize:10,color:'var(--tx3)'}}>{result.total_sensitive_items_found} sensitive items detected</div></div>
              </div>
              <p style={{fontSize:11,color:'var(--tx2)',lineHeight:1.7,marginBottom:14}}>{result.summary}</p>
              <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                {Object.entries(result.category_breakdown).map(([cat,data]) => (
                  <div key={cat} style={{padding:'5px 10px',background:'rgba(59,130,246,0.08)',border:'1px solid rgba(59,130,246,0.2)',borderRadius:6,fontSize:10}}>
                    <span style={{color:'var(--tx3)',textTransform:'capitalize'}}>{cat}: </span><span style={{color:'var(--tx)',fontWeight:600}}>{data.total_count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{background:'linear-gradient(135deg,var(--bg2),var(--bg3))',border:'1px solid var(--brd)',borderRadius:12,overflow:'hidden',marginBottom:16}}>
            <div style={{padding:'14px 18px',borderBottom:'1px solid var(--brd)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{fontSize:10,color:'var(--tx3)',textTransform:'uppercase',letterSpacing:1,fontWeight:600}}>Detected Sensitive Elements</span>
              <span style={{fontSize:10,color:'var(--tx3)'}}>{result.top_findings.length} types found</span>
            </div>
            <table className="stbl">
              <thead><tr><th>Entity Type</th><th>Category</th><th>Occurrences</th><th>Context Confidence</th><th>Adjusted Score</th><th>Context</th></tr></thead>
              <tbody>
                {result.top_findings.map((f,i) => (
                  <>
                    <tr key={i}>
                      <td style={{color:'var(--tx)',fontWeight:600}}>{f.entity_type}</td>
                      <td><span className="badge badge-info" style={{textTransform:'capitalize'}}>{f.category}</span></td>
                      <td style={{color:'var(--tx)'}}>{f.occurrences}×</td>
                      <td>
                        <div style={{display:'flex',alignItems:'center',gap:8}}>
                          <div style={{flex:1,height:5,background:'var(--brd)',borderRadius:3,overflow:'hidden',minWidth:60}}>
                            <div style={{height:'100%',borderRadius:3,width:`${f.context_confidence_percent}%`,background:f.context_confidence_percent>70?'#ef4444':f.context_confidence_percent>40?'#f59e0b':'#22c55e'}}/>
                          </div>
                          <span style={{fontSize:10,minWidth:30}}>{f.context_confidence_percent}%</span>
                        </div>
                      </td>
                      <td style={{fontWeight:700,color:f.adjusted_score>50?'#ef4444':f.adjusted_score>25?'#f59e0b':'#22c55e'}}>{f.adjusted_score.toFixed(1)}</td>
                      <td>{f.context_snippet && <button className="btn-sm" onClick={() => setExpandedFinding(expandedFinding===i?null:i)}>{expandedFinding===i?'Hide':'View'}</button>}</td>
                    </tr>
                    {expandedFinding===i && f.context_snippet && (
                      <tr key={`ctx-${i}`}>
                        <td colSpan={6} style={{padding:'10px 16px',background:'rgba(59,130,246,0.04)',borderLeft:'3px solid var(--blue)'}}>
                          <div style={{fontSize:10,color:'var(--tx3)',marginBottom:4,textTransform:'uppercase',letterSpacing:1}}>Context snippet</div>
                          <div style={{fontSize:11,color:'var(--tx2)',lineHeight:1.6,fontStyle:'italic'}}>"{f.context_snippet}"</div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{background:'linear-gradient(135deg,var(--bg2),var(--bg3))',border:'1px solid var(--brd)',borderRadius:12,padding:18,marginBottom:16}}>
            <p style={{fontSize:10,color:'var(--tx3)',textTransform:'uppercase',letterSpacing:1,marginBottom:14,fontWeight:600}}>Risk Breakdown by Category</p>
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
              {Object.entries(result.category_breakdown).sort((a,b)=>b[1].highest_score-a[1].highest_score).map(([cat,data]) => (
                <div key={cat}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                    <span style={{fontSize:11,color:'var(--tx2)',textTransform:'capitalize'}}>{cat} <span style={{color:'var(--tx3)',fontSize:10}}>({data.total_count} items)</span></span>
                    <span style={{fontSize:11,color:'var(--tx)',fontWeight:600}}>{data.highest_score.toFixed(1)}</span>
                  </div>
                  <div style={{background:'var(--brd)',borderRadius:4,height:7,overflow:'hidden'}}>
                    <div style={{height:'100%',borderRadius:4,width:`${Math.min(100,data.highest_score)}%`,background:'linear-gradient(90deg,var(--blue),#06b6d4)',transition:'width 1s ease'}}/>
                  </div>
                  <div style={{display:'flex',gap:6,marginTop:4,flexWrap:'wrap'}}>
                    {data.entity_types.slice(0,3).map(type => (
                      <span key={type} style={{fontSize:9,padding:'2px 6px',background:'rgba(59,130,246,0.1)',border:'1px solid rgba(59,130,246,0.2)',borderRadius:3,color:'#93c5fd'}}>{type}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{background:'linear-gradient(135deg,var(--bg2),var(--bg3))',border:'1px solid var(--brd)',borderRadius:12,padding:18}}>
            <p style={{fontSize:10,color:'var(--tx3)',textTransform:'uppercase',letterSpacing:1,marginBottom:14,fontWeight:600}}>Security Recommendations</p>
            <div style={{display:'flex',flexDirection:'column',gap:8}}>
              {result.recommendations.map((rec,i) => (
                <div key={i} style={{display:'flex',alignItems:'flex-start',gap:10,padding:'10px 14px',background:'rgba(34,197,94,0.04)',border:'1px solid rgba(34,197,94,0.15)',borderRadius:8,fontSize:11,color:'var(--tx2)',lineHeight:1.5}}>
                  <span style={{color:'#22c55e',fontSize:13,flexShrink:0,marginTop:1}}>✓</span>{rec}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
