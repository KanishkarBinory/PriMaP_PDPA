'use client'

// DivisionsPage.tsx
// Shows all divisions as clickable cards in a grid.
// Each card shows the division name, owner, file count.
// Hovering reveals a delete button (red X) in the top-right corner.

import { useState } from 'react'
import type { Division } from '../page'
import CreateDivisionModal from './CreateDivisionModal'
import ConfirmModal from './ConfirmModal'

interface DivisionsPageProps {
  divisions:        Division[]
  onOpenDiv:        (id: string) => void
  onDeleteDiv:      (id: string) => void
  onCreateDivision: (name: string, user: string, desc: string) => void
}

export default function DivisionsPage({ divisions, onOpenDiv, onDeleteDiv, onCreateDivision }: DivisionsPageProps) {
  const [showCreate, setShowCreate] = useState(false)
  const [confirmDiv, setConfirmDiv] = useState<Division | null>(null)

  const handleDeleteClick = (e: React.MouseEvent, div: Division) => {
    e.stopPropagation() // Prevent the card click from also firing
    setConfirmDiv(div)
  }

  const handleConfirmDelete = () => {
    if (confirmDiv) {
      onDeleteDiv(confirmDiv.id)
      setConfirmDiv(null)
    }
  }

  return (
    <div className="pw">

      <div className="topbar">
        <div>
          <h1 className="ptitle">Divisions</h1>
          <p className="psub">Manage your organisation data divisions</p>
        </div>
        <button className="btn-p" onClick={() => setShowCreate(true)}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Create Division
        </button>
      </div>

      {divisions.length === 0 ? (
        <div className="empty" style={{ marginTop: 60 }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 12, opacity: 0.28, display: 'block', margin: '0 auto 12px' }}>
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
          </svg>
          <p>No divisions created yet</p>
          <small>Click Create Division to get started</small>
        </div>
      ) : (
        <div className="dgrid">
          {divisions.map(div => (
            <div className="fcard" key={div.id} onClick={() => onOpenDiv(div.id)}>
              {/* Delete button — visible on hover via CSS */}
              <button
                className="del-div-btn"
                onClick={e => handleDeleteClick(e, div)}
                title="Delete division"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>

              <svg className="ficon" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
              </svg>

              <p className="fname">{div.name}</p>
              <p className="fmeta">Owner: {div.user}</p>
              <p className="fmeta">{div.files.length} file{div.files.length !== 1 ? 's' : ''}</p>
            </div>
          ))}
        </div>
      )}

      {/* Create Division Modal */}
      {showCreate && (
        <CreateDivisionModal
          onClose={() => setShowCreate(false)}
          onCreate={(name, user, desc) => {
            onCreateDivision(name, user, desc)
            setShowCreate(false)
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {confirmDiv && (
        <ConfirmModal
          title="Delete Division"
          message="This will permanently delete the division and all files inside it. This action cannot be undone."
          detail={`Division: ${confirmDiv.name} • ${confirmDiv.files.length} file(s) will be permanently deleted`}
          onCancel={() => setConfirmDiv(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

    </div>
  )
}