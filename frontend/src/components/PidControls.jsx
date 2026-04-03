import React, { useState } from 'react'

function Slider({ label, value, min, max, step=0.5, onChange }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="font-mono" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.12em' }}>{label}</span>
        <span className="font-mono font-bold" style={{ color:'var(--cyan)', fontSize:'12px' }}>{value}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{
          width:'100%', height:3, accentColor:'var(--cyan)',
          cursor:'pointer', background:'var(--bg-surface)',
        }}
      />
    </div>
  )
}

export default function PidControls({ onSend }) {
  const [kp,   setKp]   = useState(22)
  const [kd,   setKd]   = useState(12)
  const [base, setBase] = useState(18)

  function apply() {
    onSend({ action:'update_pid', kp, kd, base })
  }

  return (
    <div className="panel p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="font-mono tracking-widest" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.2em' }}>PID TUNING</div>
        <button onClick={apply}
          className="font-mono text-xs px-3 py-0.5 transition-all duration-150 hover:opacity-80"
          style={{ color:'var(--green)', border:'1px solid var(--green)', background:'var(--green-glow)', letterSpacing:'0.1em' }}>
          APPLY
        </button>
      </div>
      <Slider label="Kp (PROPORTIONAL)" value={kp}   min={0} max={50} step={0.5} onChange={setKp}/>
      <Slider label="Kd (DERIVATIVE)"   value={kd}   min={0} max={30} step={0.5} onChange={setKd}/>
      <Slider label="BASE SPEED"        value={base} min={0} max={35} step={1}   onChange={setBase}/>
    </div>
  )
}
