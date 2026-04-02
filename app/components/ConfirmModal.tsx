'use client'

// ConfirmModal.tsx
// Reusable confirmation dialog — used for both Delete Division and Delete File.
// Shows a red warning icon, a message, optional detail text, and Cancel/Delete buttons.

interface ConfirmModalProps {
  title:     string
  message:   string
  detail?:   string
  onCancel:  () => void
  onConfirm: () => void
}

export default function ConfirmModal({ title, message, detail, onCancel, onConfirm }: ConfirmModalProps) {
  return (
    <div className="confirm-overlay active" onClick={e => { if (e.target === e.currentTarget) onCancel() }}>
      <div className="confirm-box">
        <div className="confirm-header">
          <div className="confirm-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          </div>
          <p className="confirm-title">{title}</p>
        </div>
        <div className="confirm-body">
          <p>{message}</p>
          {detail && <div className="confirm-detail">{detail}</div>}
        </div>
        <div className="confirm-actions">
          <button className="confirm-btn-cancel" onClick={onCancel}>Cancel</button>
          <button className="confirm-btn-delete" onClick={onConfirm}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline', verticalAlign: 'middle', marginRight: 5 }}>
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
            Delete Forever
          </button>
        </div>
      </div>
    </div>
  )
}