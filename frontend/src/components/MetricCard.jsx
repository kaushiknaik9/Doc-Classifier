import React, { useRef, useEffect } from 'react'

export default function MetricCard({ label, value, unit, color = 'var(--cyan)', sub, wide }) {
  const valRef = useRef(null)
  const prev   = useRef(value)

  useEffect(() => {
    if (prev.current !== value && valRef.current) {
      valRef.current.classList.remove('value-flash')
      void valRef.current.offsetWidth
      valRef.current.classList.add('value-flash')
      prev.current = value
    }
  }, [value])

  return (
    <div className="panel p-3 flex flex-col justify-between" style={{ minHeight: 90 }}>
      {/* Top accent */}
      <div style={{ position:'absolute', top:0, left:0, right:0, height:2,
        background:`linear-gradient(90deg,transparent,${color},transparent)`, opacity:0.6 }}/>

      {/* Corner brackets */}
      <div className="bracket bracket-tl"/><div className="bracket bracket-br"/>

      <div className="font-mono tracking-widest" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.2em' }}>
        {label}
      </div>

      <div ref={valRef} className="flex items-end gap-1 mt-1">
        <span className="font-display font-bold leading-none" style={{ color, fontSize:'1.9rem' }}>
          {value ?? '—'}
        </span>
        {unit && <span className="font-mono text-xs mb-1" style={{ color:'var(--text-secondary)' }}>{unit}</span>}
      </div>

      {sub && (
        <div className="font-mono mt-1" style={{ color:'var(--text-muted)', fontSize:'9px', letterSpacing:'0.1em' }}>{sub}</div>
      )}
    </div>
  )
}
