'use client'

// AboutPDPA.tsx
// The PDPA information page — explains the Personal Data Protection Act,
// the 9 core obligations, data sensitivity classification, and how SENTINEL helps.
// This is pure display content — no API calls needed.

export default function AboutPDPA() {
  const obligations = [
    ['1', 'Consent Obligation',     'Organisations must obtain consent before collecting, using, or disclosing personal data. Consent must be informed and freely given.'],
    ['2', 'Purpose Limitation',     'Personal data may only be collected for purposes a reasonable person would consider appropriate and for which consent has been given.'],
    ['3', 'Notification Obligation','Organisations must inform individuals of the purposes for which their personal data is being collected on or before collection.'],
    ['4', 'Access and Correction',  'Individuals have the right to request access to their personal data and to request corrections to any inaccurate data.'],
    ['5', 'Accuracy Obligation',    'Organisations must make reasonable efforts to ensure personal data is accurate and complete when making decisions affecting the individual.'],
    ['6', 'Protection Obligation',  'Organisations must protect personal data with reasonable security arrangements to prevent unauthorised access, use, or disclosure.'],
    ['7', 'Retention Limitation',   'Personal data should not be retained once no longer necessary for any business or legal purpose.'],
    ['8', 'Transfer Limitation',    'Personal data may only be transferred outside Singapore if the recipient provides comparable protection to the PDPA.'],
    ['9', 'Accountability Obligation','Organisations must designate an individual responsible for ensuring PDPA compliance throughout the organisation.'],
  ]

  const sensitivityLevels = [
    ['Critical', '#ef4444', 'Health records, biometric data, financial statements, NRIC numbers, legal documents, system credentials'],
    ['High',     '#f59e0b', 'Employee records, salary info, contact details, performance reviews, client personal data'],
    ['Medium',   '#eab308', 'Internal documents with personal references, HR correspondence, project records'],
    ['Low',      '#22c55e', 'Public information, anonymised data, general company communications, published reports'],
  ]

  const howSentinelHelps = [
    ['#3b82f6', 'Auto Classification', 'Files automatically classified by sensitivity upon upload ensuring PDPA-compliant handling.'],
    ['#22c55e', 'Audit Trail',         'Every action logged with timestamp, user, and detail for full PDPA accountability.'],
    ['#f59e0b', 'Risk Assessment',     'Each file receives a risk score and compliance checklist for immediate remediation.'],
    ['#06b6d4', 'Access Control',      'Division-based structure ensures personal data is only accessible to authorised personnel.'],
  ]

  const penalties = [
    'Financial penalties up to S$1 million for PDPA breaches',
    'PDPC may direct organisations to stop collection or use of data',
    'Organisations may be required to destroy data collected in breach',
    'Criminal prosecution for individuals responsible for wilful breaches',
    'Mandatory breach notification to PDPC within 3 calendar days',
    'Public enforcement decisions causing severe reputational damage',
  ]

  return (
    <div className="pw">

      <div className="topbar">
        <div>
          <h1 className="ptitle">About PDPA</h1>
          <p className="psub">Personal Data Protection Act — Complete Guide</p>
        </div>
      </div>

      {/* Hero section */}
      <div className="pdpa-hero">
        <h1>Personal Data Protection Act (PDPA)</h1>
        <p>
          The PDPA is comprehensive data protection legislation governing the collection, use, disclosure,
          and management of personal data by organisations. It establishes a baseline standard of protection
          for individuals and imposes obligations on organisations handling personal data, balancing legitimate
          business needs with individuals&apos; right to protect their personal information.
        </p>
      </div>

      {/* What is personal data + Who does it apply to */}
      <div className="pgrid">
        <div className="pcard">
          <h2>What is Personal Data?</h2>
          <p>
            Personal data is any data about an individual who can be identified from that data or from that
            data combined with other information. This includes names, NRIC numbers, contact details,
            photographs, medical records, financial information, and employment records.
          </p>
        </div>
        <div className="pcard">
          <h2>Who Does PDPA Apply To?</h2>
          <p>
            The PDPA applies to all private sector organisations in Singapore that collect, use, or disclose
            personal data, including companies, sole proprietors, partnerships, and non-profit organisations.
            PDPA principles are widely adopted as best practice across all sectors.
          </p>
        </div>
      </div>

      {/* The 9 obligations */}
      <div className="pcard">
        <h2>The 9 Core PDPA Obligations</h2>
        {obligations.map(([num, title, desc]) => (
          <div className="ppr" key={num}>
            <div className="pnum">{num}</div>
            <div>
              <p className="pt2">{title}</p>
              <p className="pd2">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sensitivity classification + Penalties */}
      <div className="pgrid" style={{ marginTop: 14 }}>
        <div className="pcard">
          <h2>Data Sensitivity Classification</h2>
          {sensitivityLevels.map(([level, color, desc]) => (
            <div key={level} style={{ display: 'flex', alignItems: 'flex-start', gap: 9, padding: 9, background: color+'0d', border: `1px solid ${color}33`, borderRadius: 8, marginBottom: 8 }}>
              <span className="badge" style={{ background: color+'22', color, border: `1px solid ${color}`, flexShrink: 0, marginTop: 1 }}>{level}</span>
              <span style={{ fontSize: 11, color: 'var(--tx2)', lineHeight: 1.7 }}>{desc}</span>
            </div>
          ))}
        </div>

        <div className="pcard">
          <h2>Penalties for Non-Compliance</h2>
          <ul>
            {penalties.map((p, i) => <li key={i}>{p}</li>)}
          </ul>
        </div>
      </div>

      {/* How SENTINEL helps */}
      <div className="pcard">
        <h2>How SENTINEL Helps You Comply</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 10, marginTop: 8 }}>
          {howSentinelHelps.map(([color, title, desc]) => (
            <div key={title} style={{ background: color+'0d', border: `1px solid ${color}2a`, borderRadius: 8, padding: 12 }}>
              <p style={{ color, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 5 }}>{title}</p>
              <p style={{ fontSize: 11, color: 'var(--tx2)', lineHeight: 1.7 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}