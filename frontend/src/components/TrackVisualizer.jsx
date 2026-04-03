import React, { useMemo } from 'react'
import { clamp } from '../utils/helpers.js'

export default function TrackVisualizer({ history, data }) {
  const error  = data?.error  ?? 0
  const irL    = data?.ir_left  ?? 1
  const irR    = data?.ir_right ?? 1
  const absErr = Math.abs(error)

  const devColor = absErr > 35 ? 'var(--red)' : absErr > 15 ? 'var(--amber)' : 'var(--green)'

  // Build path from last 30 history points
  const pathPoints = useMemo(() => {
    const slice = history.slice(-30)
    return slice.map((d, i) => {
      const x = (i / Math.max(slice.length - 1, 1)) * 180 + 10
      const y = 50 + clamp(d.error / 60, -1, 1) * 32
      return `${x},${y}`
    }).join(' ')
  }, [history])

  // Robot position X
  const robotX = 100 + clamp(error / 60, -1, 1) * 40

  return (
    <div className="panel p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="font-mono tracking-widest" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.2em' }}>PATH VISUALIZER</span>
        <span className="font-mono text-xs" style={{ color: devColor }}>
          {absErr < 5 ? 'ON TRACK' : absErr < 20 ? 'DRIFTING' : 'OFF TRACK'}
        </span>
      </div>

      <svg viewBox="0 0 200 100" style={{ width:'100%', height: 100, display:'block' }}>
        {/* Track borders */}
        <line x1="10" y1="18" x2="190" y2="18" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5"/>
        <line x1="10" y1="82" x2="190" y2="82" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5"/>

        {/* Track fill */}
        <rect x="10" y="18" width="180" height="64" fill="rgba(255,255,255,0.02)" rx="2"/>

        {/* Center line (ideal path) */}
        <line x1="10" y1="50" x2="190" y2="50" stroke="rgba(255,255,255,0.12)" strokeWidth="0.8" strokeDasharray="6 4"/>

        {/* Safe zone */}
        <rect x="10" y="38" width="180" height="24" fill="rgba(34,197,94,0.04)" rx="1"/>

        {/* Actual path trace */}
        {pathPoints && (
          <polyline points={pathPoints} fill="none" stroke={devColor} strokeWidth="1.5"
            strokeLinejoin="round" opacity="0.7"/>
        )}

        {/* Robot icon */}
        <g transform={`translate(${robotX}, 50)`} style={{ transition:'transform 0.15s ease' }}>
          <rect x="-6" y="-5" width="12" height="10" fill={devColor} rx="1" opacity="0.9"/>
          <rect x="-3" y="-8" width="6" height="3" fill={devColor} rx="1" opacity="0.6"/>
          {/* Wheels */}
          <rect x="-8" y="-6" width="2.5" height="5" fill="rgba(255,255,255,0.3)" rx="0.5"/>
          <rect x="5.5" y="-6" width="2.5" height="5" fill="rgba(255,255,255,0.3)" rx="0.5"/>
          <rect x="-8" y="1" width="2.5" height="5" fill="rgba(255,255,255,0.3)" rx="0.5"/>
          <rect x="5.5" y="1" width="2.5" height="5" fill="rgba(255,255,255,0.3)" rx="0.5"/>
          {/* Glow */}
          <circle cx="0" cy="0" r="10" fill={devColor} opacity="0.08"/>
        </g>

        {/* IR sensor indicators */}
        <g transform="translate(10, 84)">
          <circle cx="40" cy="0" r="3" fill={irL === 0 ? 'var(--green)' : 'var(--text-muted)'} opacity="0.9"/>
          <text x="40" y="8" textAnchor="middle" fill="var(--text-muted)" fontSize="5" fontFamily="Share Tech Mono">IR-L</text>
        </g>
        <g transform="translate(150, 84)">
          <circle cx="0" cy="0" r="3" fill={irR === 0 ? 'var(--green)' : 'var(--text-muted)'} opacity="0.9"/>
          <text x="0" y="8" textAnchor="middle" fill="var(--text-muted)" fontSize="5" fontFamily="Share Tech Mono">IR-R</text>
        </g>

        {/* Deviation label */}
        <text x="195" y="50" textAnchor="end" fill={devColor} fontSize="6" fontFamily="Share Tech Mono" dominantBaseline="middle">
          {error >= 0 ? '+' : ''}{error.toFixed(1)}
        </text>
      </svg>
    </div>
  )
}
