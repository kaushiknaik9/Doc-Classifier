import React from 'react'
import { fmtDiff } from '../utils/helpers.js'

const TYPE_CFG = {
  obstacle: {
    label: 'OBSTACLE',
    color: 'var(--red)',
    bg:    'rgba(239,68,68,0.08)',
    bdr:   'rgba(239,68,68,0.25)',
    icon:  '⬡',
  },
  magnetic: {
    label: 'MAGNETIC',
    color: 'var(--blue)',
    bg:    'rgba(59,130,246,0.08)',
    bdr:   'rgba(59,130,246,0.25)',
    icon:  '⊛',
  },
}

function EventRow({ evt, selected, onSelect }) {
  const cfg = TYPE_CFG[evt.type] || TYPE_CFG.obstacle

  return (
    <div
      onClick={() => onSelect(evt)}
      className="flex items-start gap-2 px-3 py-2 cursor-pointer transition-all duration-150 animate-slide-up"
      style={{
        background:   selected ? cfg.bg : 'transparent',
        borderLeft:   `2px solid ${selected ? cfg.color : 'transparent'}`,
        borderBottom: '1px solid var(--border)',
      }}
    >
      {/* Type badge */}
      <div className="shrink-0 flex items-center gap-1 px-1.5 py-0.5 rounded-sm mt-0.5"
        style={{ background: cfg.bg, border:`1px solid ${cfg.bdr}` }}>
        <span style={{ color: cfg.color, fontSize:'9px' }}>{cfg.icon}</span>
        <span className="font-mono" style={{ color: cfg.color, fontSize:'8px', letterSpacing:'0.1em' }}>{cfg.label}</span>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs" style={{ color:'var(--text-secondary)' }}>{fmtDiff(evt.time)}</span>
          {evt.distance != null && (
            <span className="font-mono text-xs" style={{ color:'var(--text-muted)' }}>{evt.distance.toFixed(1)} cm</span>
          )}
        </div>
        {evt.image && (
          <div className="font-mono mt-0.5 truncate" style={{ color:'var(--text-muted)', fontSize:'9px' }}>
            📷 {evt.image}
          </div>
        )}
      </div>

      {/* Image preview indicator */}
      {evt.image && (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          style={{ color:'var(--text-muted)', shrink:0, marginTop:2 }}>
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21 15 16 10 5 21"/>
        </svg>
      )}
    </div>
  )
}

export default function EventList({ events, selEvent, onSelect }) {
  const obstacleCount = events.filter(e => e.type === 'obstacle').length
  const magneticCount = events.filter(e => e.type === 'magnetic').length

  return (
    <div className="panel flex flex-col h-full" style={{ overflow:'hidden' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 shrink-0"
        style={{ borderBottom:'1px solid var(--border)' }}>
        <div>
          <div className="font-mono tracking-widest" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.2em' }}>INCIDENT FEED</div>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs" style={{ color:'var(--red)' }}>⬡ {obstacleCount}</span>
          <span className="font-mono text-xs" style={{ color:'var(--blue)' }}>⊛ {magneticCount}</span>
          {/* Live indicator */}
          <span className="live-dot red" style={{ width:6, height:6 }}/>
        </div>
      </div>

      {/* List */}
      <div className="scroll-y flex-1">
        {events.length === 0 ? (
          <div className="flex items-center justify-center h-full py-8">
            <span className="font-mono text-xs" style={{ color:'var(--text-muted)' }}>NO INCIDENTS LOGGED</span>
          </div>
        ) : (
          events.map(evt => (
            <EventRow key={evt.id} evt={evt} selected={selEvent?.id === evt.id} onSelect={onSelect}/>
          ))
        )}
      </div>
    </div>
  )
}
