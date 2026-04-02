'use client'

// Sidebar.tsx
// The left navigation panel — fixed 240px wide, always visible.
// Shows the logo, nav items, division sub-items, user info, session timer,
// and the sign out button at the bottom.

import { useState } from 'react'
import type { Division, PageName } from '../page'

interface SidebarProps {
  activePage:  PageName
  activeDivId: string | null
  divisions:   Division[]
  currentUser: string
  sessionTime: string
  onNavigate:  (page: PageName, divId?: string) => void
  onLogout:    () => void
}

export default function Sidebar({
  activePage, activeDivId, divisions, currentUser, sessionTime, onNavigate, onLogout
}: SidebarProps) {
  // Controls whether the Division sub-menu is expanded
  const [divOpen, setDivOpen] = useState(true)

  // Returns the CSS class for a top-level nav button
  const navClass = (page: PageName) => {
    const isActive = activePage === page || (page === 'divisions' && activePage === 'detail')
    return `nb${isActive ? ' active' : ''}`
  }

  const handleDivClick = () => {
    if (divisions.length > 0) {
      setDivOpen(o => !o)
    } else {
      onNavigate('divisions')
    }
  }

  return (
    <div id="sb">

      {/* ── Logo ── */}
      <div className="logo">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
        <span className="logo-t">PriMaP.LK</span>
      </div>

      {/* ── Navigation ── */}
      <nav id="nav">

        {/* Dashboard */}
        <button className={navClass('dashboard')} onClick={() => onNavigate('dashboard')}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <span style={{ flex: 1 }}>Dashboard</span>
        </button>

        {/* Division — with collapsible sub-items */}
        <button
          className={`nb${(activePage === 'divisions' || activePage === 'detail') ? ' active' : ''}${divOpen && divisions.length > 0 ? ' open' : ''}`}
          onClick={handleDivClick}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
          </svg>
          <span style={{ flex: 1 }}>Division</span>
          {divisions.length > 0 && (
            <svg className="arr" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          )}
        </button>

        {/* Division sub-items — one button per created division */}
        <div className={`dsub${divOpen && divisions.length > 0 ? ' open' : ''}`}>
          {divisions.map(div => (
            <button
              key={div.id}
              className={`di${activeDivId === div.id && activePage === 'detail' ? ' active' : ''}`}
              onClick={() => onNavigate('detail', div.id)}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
              </svg>
              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {div.name}
              </span>
              <span className="dbadge">{div.files.length}</span>
            </button>
          ))}
        </div>

        {/* Log Info */}
        <button className={navClass('logs')} onClick={() => onNavigate('logs')}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="8" y1="6" x2="21" y2="6"/>
            <line x1="8" y1="12" x2="21" y2="12"/>
            <line x1="8" y1="18" x2="21" y2="18"/>
            <circle cx="3" cy="6" r=".5" fill="currentColor"/>
            <circle cx="3" cy="12" r=".5" fill="currentColor"/>
            <circle cx="3" cy="18" r=".5" fill="currentColor"/>
          </svg>
          <span style={{ flex: 1 }}>Log Info</span>
        </button>

        {/* About PDPA */}
        <button className={navClass('pdpa')} onClick={() => onNavigate('pdpa')}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <span style={{ flex: 1 }}>About PDPA</span>
        </button>

      </nav>

      {/* ── Footer: User info + session + logout ── */}
      <div className="sbft">
        <div className="auth-user-info">
          <div className="auth-avatar">
            {currentUser.charAt(0).toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden', flex: 1, minWidth: 0 }}>
            <div className="auth-uname">{currentUser}</div>
            <div className="auth-urole">PDPA Administrator</div>
          </div>
        </div>
        <div className="sbfr">
          <span className="dot" />
          <span className="sft">System Operational</span>
        </div>
        <div className="stm">Session: {sessionTime}</div>
        <div className="logout-sep" />
        <button className="logout-btn" onClick={onLogout}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Sign Out
        </button>
      </div>

    </div>
  )
}