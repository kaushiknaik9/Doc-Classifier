import React from 'react'
import { threatLevel } from '../utils/helpers.js'

const SEGMENTS = 5

export default function ThreatMeter({ error, distance }) {
  const threat = threatLevel(error, distance)
  const { level, label, color } = threat

  const segColors = ['var(--green)', '#84cc16', '#eab308', 'var(--amber)', 'var(--red)']

  return (
    <div className="panel p-3 flex flex-col gap-2">
      <div className="span span-tl"/><div className="span span-tr"/>

      <div className="flex items-center justify-between">
        <span className="font-mono text-xs tracking-widest" style={{ color:'var(--text-muted)', fontSize:'9px', letterSpacing:'0.18em' }}>
          THREAT LEVEL
        </span>
        <span className="font-display font-bold text-sm tracking-widest" style={{ color, letterSpacing:'0.15em', fontSize:'11px' }}>
          {label}
        </span>
      </div>

      {/* Segment bar */}
      <div className="flex gap-1" style={{ height: 10 }}>
        {Array.from({ length: SEGMENTS }).map((_, i) => (
          <div key={i} className="flex-1 rounded-sm transition-all duration-300"
            style={{
              background: i <= level ? segColors[i] : 'var(--bg-surface)',
              border: `1px solid ${i <= level ? segColors[i] : 'var(--border)'}`,
              boxShadow: i <= level ? `0 0 8px ${segColors[i]}` : 'none',
            }}
          />
        ))}
      </div>

      {/* Labels */}
      <div className="flex justify-between">
        {['NOM', 'LOW', 'MOD', 'HIGH', 'CRIT'].map((l, i) => (
          <span key={l} className="font-mono" style={{
            fontSize: '7px',
            color: i <= level ? segColors[i] : 'var(--text-muted)',
            letterSpacing: '0.1em',
          }}>{l}</span>
        ))}
      </div>

      {/* Values row */}
      <div className="flex justify-between pt-1" style={{ borderTop:'1px solid var(--border)' }}>
        <span className="font-mono text-xs" style={{ color:'var(--text-muted)' }}>
          ERR <span style={{ color }}>{(error ?? 0) >= 0 ? '+' : ''}{(error ?? 0).toFixed(1)}</span>
        </span>
        <span className="font-mono text-xs" style={{ color:'var(--text-muted)' }}>
          DIST <span style={{ color: (distance ?? 99) < 25 ? 'var(--red)' : 'var(--cyan)' }}>
            {distance != null ? `${distance.toFixed(0)} cm` : '—'}
          </span>
        </span>
      </div>
    </div>
  )
}
