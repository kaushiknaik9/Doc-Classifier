import React from 'react'

const COLOR_MAP = {
  red:   { fg:'var(--red)',   bg:'rgba(239,68,68,0.12)',   bdr:'rgba(239,68,68,0.35)'   },
  amber: { fg:'var(--amber)', bg:'rgba(232,160,32,0.12)',  bdr:'rgba(232,160,32,0.35)'  },
  green: { fg:'var(--green)', bg:'rgba(34,197,94,0.12)',   bdr:'rgba(34,197,94,0.35)'   },
  cyan:  { fg:'var(--cyan)',  bg:'rgba(6,182,212,0.12)',   bdr:'rgba(6,182,212,0.35)'   },
}

export default function AlertToast({ alerts }) {
  if (!alerts.length) return null

  return (
    <div className="fixed top-14 right-4 flex flex-col gap-2 z-50 pointer-events-none"
      style={{ maxWidth: 320 }}>
      {alerts.map(a => {
        const c = COLOR_MAP[a.color] || COLOR_MAP.amber
        return (
          <div key={a.id} className="flex items-center gap-3 px-4 py-2 animate-slide-up"
            style={{
              background: c.bg,
              border: `1px solid ${c.bdr}`,
              backdropFilter: 'blur(8px)',
            }}>
            {/* Blink indicator */}
            <span className="animate-blink" style={{ color: c.fg, fontSize:14 }}>⚠</span>
            <span className="font-mono font-bold" style={{ color: c.fg, fontSize:'11px', letterSpacing:'0.1em' }}>
              {a.msg}
            </span>
          </div>
        )
      })}
    </div>
  )
}
