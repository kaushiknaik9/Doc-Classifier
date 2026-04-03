import React from 'react'
import { motorPct } from '../utils/helpers.js'

function MotorBar({ label, value, side }) {
  const pct   = motorPct(value)
  const color = pct > 80 ? 'var(--amber)' : pct > 50 ? 'var(--cyan)' : 'var(--green)'

  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="font-mono" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.15em' }}>{label}</span>

      {/* Vertical bar */}
      <div className="relative rounded-sm overflow-hidden"
        style={{ width:24, height:72, background:'var(--bg-surface)', border:'1px solid var(--border)' }}>
        {/* Tick lines */}
        {[25,50,75].map(t => (
          <div key={t} style={{ position:'absolute', left:0, right:0, bottom:`${t}%`, height:1, background:'rgba(255,255,255,0.06)' }}/>
        ))}
        {/* Fill */}
        <div className="absolute bottom-0 left-0 right-0 transition-all duration-200"
          style={{ height:`${pct}%`, background:`linear-gradient(to top, ${color}, ${color}80)`,
            boxShadow:`0 0 10px ${color}` }}/>
      </div>

      {/* PWM value */}
      <span className="font-mono font-bold" style={{ color, fontSize:'11px' }}>{value?.toFixed(0) ?? '—'}</span>
      <span className="font-mono" style={{ color:'var(--text-muted)', fontSize:'8px' }}>{pct}%</span>
    </div>
  )
}

export default function MotorPanel({ motorLeft, motorRight }) {
  const diff = Math.abs((motorLeft ?? 0) - (motorRight ?? 0))
  const balanced = diff < 5

  return (
    <div className="panel p-3 flex flex-col gap-2">
      <div className="font-mono tracking-widest" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.2em' }}>DRIVE SYSTEM</div>

      <div className="flex justify-around items-end">
        <MotorBar label="L-MOTOR" value={motorLeft}/>

        {/* Center diff readout */}
        <div className="flex flex-col items-center gap-1 mb-2">
          <div className="font-mono" style={{ color:'var(--text-muted)', fontSize:'7px' }}>DIFF</div>
          <div className="font-mono font-bold" style={{ color: balanced ? 'var(--green)' : 'var(--amber)', fontSize:'14px' }}>
            {diff.toFixed(0)}
          </div>
          <div className="font-mono" style={{ color: balanced ? 'var(--green)' : 'var(--amber)', fontSize:'7px' }}>
            {balanced ? 'BAL' : 'SKEW'}
          </div>
        </div>

        <MotorBar label="R-MOTOR" value={motorRight}/>
      </div>
    </div>
  )
}
