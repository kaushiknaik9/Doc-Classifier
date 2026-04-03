import React, { useMemo } from 'react'
import { ResponsiveContainer, AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine, CartesianGrid } from 'recharts'

function Tip({ active, payload }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--bg-surface)', border:'1px solid var(--border-hi)', padding:'6px 10px', fontFamily:'Share Tech Mono,monospace', fontSize:11, color:'var(--text-secondary)' }}>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}</div>
      ))}
    </div>
  )
}

export default function PidChart({ history, data }) {
  const chartData = useMemo(() => history.map((d, i) => ({
    i, pid: d.pid, error: d.error
  })), [history])

  const pid   = data?.pid   ?? 0
  const error = data?.error ?? 0

  const errColor = Math.abs(error) > 35 ? 'var(--red)' : Math.abs(error) > 15 ? 'var(--amber)' : 'var(--green)'

  return (
    <div className="panel p-3 flex flex-col gap-2 h-full">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <div className="font-mono tracking-widest" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.2em' }}>PID CONTROLLER</div>
          <div className="font-body font-semibold text-sm" style={{ color:'var(--text-primary)' }}>Real-Time Trace</div>
        </div>
        <div className="flex gap-4">
          <div className="text-right">
            <div className="font-mono" style={{ color:'var(--text-muted)', fontSize:'8px' }}>PID OUT</div>
            <div className="font-mono font-bold" style={{ color:'var(--cyan)', fontSize:'16px' }}>{pid.toFixed(2)}</div>
          </div>
          <div style={{ width:1, background:'var(--border-hi)' }}/>
          <div className="text-right">
            <div className="font-mono" style={{ color:'var(--text-muted)', fontSize:'8px' }}>TRACK ERR</div>
            <div className="font-mono font-bold" style={{ color: errColor, fontSize:'16px' }}>
              {error >= 0 ? '+' : ''}{error.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1" style={{ minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top:4, right:4, bottom:0, left:-28 }}>
            <defs>
              <linearGradient id="pidGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--cyan)" stopOpacity={0.3}/>
                <stop offset="100%" stopColor="var(--cyan)" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="errGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--amber)" stopOpacity={0.2}/>
                <stop offset="100%" stopColor="var(--amber)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.03)" vertical={false}/>
            <XAxis dataKey="i" hide/>
            <YAxis tick={{ fontSize:8, fill:'var(--text-muted)', fontFamily:'Share Tech Mono' }} tickLine={false} axisLine={false}/>
            <Tooltip content={<Tip/>}/>
            <ReferenceLine y={0} stroke="rgba(255,255,255,0.07)" strokeDasharray="4 4"/>
            <Area type="monotone" dataKey="pid"   name="PID"   stroke="var(--cyan)"  strokeWidth={1.5} fill="url(#pidGrad)" dot={false} isAnimationActive={false}/>
            <Area type="monotone" dataKey="error" name="Error" stroke="var(--amber)" strokeWidth={1}   fill="url(#errGrad)" dot={false} isAnimationActive={false} strokeDasharray="5 3"/>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex gap-4 shrink-0">
        <div className="flex items-center gap-1.5">
          <div style={{ width:16, height:2, background:'var(--cyan)' }}/>
          <span className="font-mono" style={{ color:'var(--text-muted)', fontSize:'9px' }}>PID OUTPUT</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div style={{ width:16, height:1, background:'var(--amber)', borderTop:'1px dashed var(--amber)' }}/>
          <span className="font-mono" style={{ color:'var(--text-muted)', fontSize:'9px' }}>TRACK ERROR</span>
        </div>
      </div>
    </div>
  )
}
