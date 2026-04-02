'use client'

// CreateDivisionModal.tsx
// The popup form for creating a new division.
// Fields: Division Name (required), Division User/Owner (required), Description (optional).

import { useState } from 'react'

interface CreateDivisionModalProps {
  onClose:  () => void
  onCreate: (name: string, user: string, desc: string) => void
}

export default function CreateDivisionModal({ onClose, onCreate }: CreateDivisionModalProps) {
  const [name, setName] = useState('')
  const [user, setUser] = useState('')
  const [desc, setDesc] = useState('')

  const handleCreate = () => {
    if (!name.trim() || !user.trim()) return
    onCreate(name.trim(), user.trim(), desc.trim())
  }

  return (
    <div className="overlay active" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="mbox">
        <div className="mhdr">
          <span className="mttl">Create Division</span>
          <button className="mcls" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="mbody">
          <div className="fgrp">
            <label>Division Name *</label>
            <input placeholder="e.g. Human Resources" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCreate()} />
          </div>
          <div className="fgrp">
            <label>Division User / Owner *</label>
            <input placeholder="e.g. John Smith" value={user} onChange={e => setUser(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCreate()} />
          </div>
          <div className="fgrp">
            <label>Description (optional)</label>
            <input placeholder="Brief description" value={desc} onChange={e => setDesc(e.target.value)} />
          </div>
          <div className="factr">
            <button className="btn-o" onClick={onClose}>Cancel</button>
            <button className="btn-p" onClick={handleCreate} style={{ opacity: name.trim() && user.trim() ? 1 : 0.5 }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Create Division
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}