import React, { useState, useEffect } from 'react'
import { fmtTime, fmtUptime } from '../utils/helpers.js'

export default function TopBar({ data, connected, simMode, score, bestStreak, onStart, onStop }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])

  const running  = data?.status === 'running'
  const uptime   = data?.uptime_s ?? 0

  return (
    <header style={{ background: 'var(--bg-deep)', borderBottom: '1px solid var(--border-hi)' }}
      className="flex items-center justify-between px-5 py-2 shrink-0 relative z-10">

      {/* LEFT — Brand */}
      <div className="flex items-center gap-4">
        {/* Logo */}
        <svg width="32" height="32" viewBox="0 0 32 32">
          <rect x="1" y="1" width="30" height="30" rx="2" fill="none" stroke="var(--cyan)" strokeWidth="0.8" opacity="0.6"/>
          <polyline points="4,24 10,10 16,18 20,12 28,16" fill="none" stroke="var(--amber)" strokeWidth="1.8" strokeLinejoin="round"/>
          <circle cx="16" cy="18" r="2.5" fill="var(--amber)" opacity="0.9"/>
          <line x1="4" y1="16" x2="28" y2="16" stroke="var(--cyan)" strokeWidth="0.5" strokeDasharray="3 3" opacity="0.3"/>
        </svg>

        <div>
          <div className="font-display text-base font-bold tracking-widest glow-amber" style={{ color: 'var(--amber)', letterSpacing:'0.25em', lineHeight:1 }}>
            TRACKVISION
          </div>
          <div className="font-mono text-xs tracking-widest" style={{ color: 'var(--text-muted)', letterSpacing:'0.2em', fontSize:'9px' }}>
            AI OPERATIONS CENTER
          </div>
        </div>

        <div style={{ width:1, height:28, background:'var(--border-hi)' }}/>

        {/* System status */}
        <div className="flex items-center gap-2">
          <span className={`live-dot ${running ? 'green' : 'red'}`}/>
          <span className="font-display text-sm font-semibold tracking-wider"
            style={{ color: running ? 'var(--green)' : 'var(--red)', letterSpacing:'0.15em' }}>
            {running ? 'OPERATIONAL' : 'STANDBY'}
          </span>
        </div>
      </div>

      {/* CENTER — Mission controls */}
      <div className="flex items-center gap-3 absolute left-1/2 -translate-x-1/2">
        <button onClick={onStart} disabled={running}
          className="flex items-center gap-2 px-4 py-1.5 font-display text-xs font-bold tracking-widest transition-all duration-150"
          style={{
            background: running ? 'transparent' : 'rgba(34,197,94,0.12)',
            border: `1px solid ${running ? 'var(--border)' : 'var(--green)'}`,
            color: running ? 'var(--text-muted)' : 'var(--green)',
            letterSpacing: '0.15em',
            cursor: running ? 'not-allowed' : 'pointer',
            opacity: running ? 0.4 : 1,
          }}>
          ▶ ENGAGE
        </button>

        <button onClick={onStop} disabled={!running}
          className="flex items-center gap-2 px-4 py-1.5 font-display text-xs font-bold tracking-widest transition-all duration-150"
          style={{
            background: !running ? 'transparent' : 'rgba(239,68,68,0.12)',
            border: `1px solid ${!running ? 'var(--border)' : 'var(--red)'}`,
            color: !running ? 'var(--text-muted)' : 'var(--red)',
            letterSpacing: '0.15em',
            cursor: !running ? 'not-allowed' : 'pointer',
            opacity: !running ? 0.4 : 1,
          }}>
          ■ HALT
        </button>

        {/* Mission uptime */}
        <div className="px-3 py-1 text-center" style={{ border:'1px solid var(--border)', background:'var(--bg-panel)' }}>
          <div className="font-mono text-xs" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.15em' }}>MISSION TIME</div>
          <div className="mission-clock font-bold" style={{ color:'var(--cyan)', fontSize:'13px' }}>{fmtUptime(uptime)}</div>
        </div>
      </div>

      {/* RIGHT — Score + connection */}
      <div className="flex items-center gap-4">
        {/* Score */}
        <div className="text-right">
          <div className="font-mono text-xs" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.15em' }}>MISSION SCORE</div>
          <div className="font-display font-bold glow-amber" style={{ color:'var(--amber)', fontSize:'18px', letterSpacing:'0.05em' }}>
            {score.toLocaleString()}
          </div>
        </div>

        <div style={{ width:1, height:28, background:'var(--border-hi)' }}/>

        {/* Best streak */}
        <div className="text-right">
          <div className="font-mono text-xs" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.15em' }}>BEST STREAK</div>
          <div className="font-mono font-bold" style={{ color:'var(--cyan)', fontSize:'15px' }}>
            {bestStreak}<span style={{ color:'var(--text-muted)', fontSize:'9px' }}> ticks</span>
          </div>
        </div>

        <div style={{ width:1, height:28, background:'var(--border-hi)' }}/>

        {/* Sim / Connection badge */}
        {simMode ? (
          <div className="flex items-center gap-1.5 px-2 py-1"
            style={{ border:'1px solid var(--amber-dim)', background:'var(--amber-glow)' }}>
            <span className="live-dot amber"/>
            <span className="font-mono text-xs" style={{ color:'var(--amber)', letterSpacing:'0.1em', fontSize:'10px' }}>SIM MODE</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <span className={`live-dot ${connected ? 'green' : 'red'}`}/>
            <span className="font-mono text-xs" style={{ color: connected ? 'var(--green)' : 'var(--red)', letterSpacing:'0.1em', fontSize:'10px' }}>
              {connected ? 'LIVE' : 'OFFLINE'}
            </span>
          </div>
        )}

        {/* Clock */}
        <div className="text-right">
          <div className="mission-clock font-bold" style={{ color:'var(--text-primary)', fontSize:'14px' }}>
            {fmtTime(now)}
          </div>
          <div className="font-mono text-xs" style={{ color:'var(--text-muted)', fontSize:'9px' }}>
            {new Date(now).toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric'})}
          </div>
        </div>
      </div>
    </header>
  )
}
