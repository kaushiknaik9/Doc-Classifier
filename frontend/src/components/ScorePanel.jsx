import React, { useMemo } from 'react'
import { stabilityPct, fmtUptime } from '../utils/helpers.js'

function StatRow({ label, value, color, bar, barPct }) {
  return (
    <div className="flex items-center justify-between py-1.5" style={{ borderBottom:'1px solid var(--border)' }}>
      <span className="font-mono" style={{ color:'var(--text-muted)', fontSize:'9px', letterSpacing:'0.12em' }}>{label}</span>
      <div className="flex items-center gap-2">
        {bar && (
          <div style={{ width:40, height:4, background:'var(--bg-surface)', borderRadius:2, overflow:'hidden' }}>
            <div style={{ width:`${barPct}%`, height:'100%', background: color, transition:'width 0.3s ease', borderRadius:2 }}/>
          </div>
        )}
        <span className="font-mono font-bold" style={{ color: color || 'var(--text-primary)', fontSize:'12px', minWidth:40, textAlign:'right' }}>{value}</span>
      </div>
    </div>
  )
}

function RankBadge({ score }) {
  const { rank, color, glow } = useMemo(() => {
    if (score >= 100000) return { rank:'S+', color:'var(--amber)', glow:'glow-amber' }
    if (score >= 50000)  return { rank:'S',  color:'var(--amber)', glow:'glow-amber' }
    if (score >= 20000)  return { rank:'A',  color:'var(--green)',  glow:'glow-green' }
    if (score >= 5000)   return { rank:'B',  color:'var(--cyan)',   glow:'glow-cyan'  }
    if (score >= 1000)   return { rank:'C',  color:'var(--text-primary)', glow:'' }
    return                      { rank:'D',  color:'var(--text-muted)', glow:'' }
  }, [score])

  return (
    <div className="flex flex-col items-center justify-center px-4"
      style={{ border:`1px solid ${color}`, background:`${color}14`, minWidth:52, minHeight:52 }}>
      <span className={`font-display font-black ${glow}`} style={{ color, fontSize:'2rem', lineHeight:1 }}>{rank}</span>
      <span className="font-mono" style={{ color:'var(--text-muted)', fontSize:'7px', letterSpacing:'0.15em' }}>RANK</span>
    </div>
  )
}

export default function ScorePanel({ data, history, score, bestStreak }) {
  const totalTicks = data?.total_ticks ?? 0
  const cleanTicks = data?.clean_ticks ?? 0
  const stability  = stabilityPct(totalTicks, cleanTicks)
  const uptime     = data?.uptime_s ?? 0

  // Avg response time from history timestamps
  const avgResponse = useMemo(() => {
    if (history.length < 2) return 500
    const deltas = []
    for (let i = 1; i < Math.min(history.length, 30); i++) {
      const dt = (history[i].timestamp ?? 0) - (history[i-1].timestamp ?? 0)
      if (dt > 0 && dt < 2000) deltas.push(dt)
    }
    if (!deltas.length) return 500
    return Math.round(deltas.reduce((a,b) => a+b, 0) / deltas.length)
  }, [history])

  const stabilityColor = stability >= 85 ? 'var(--green)' : stability >= 60 ? 'var(--amber)' : 'var(--red)'

  // Obstacle avoidance: derive from events not passed as prop — just use stability proxy
  const avgDeviation = history.length
    ? (history.reduce((s,d) => s + Math.abs(d.error ?? 0), 0) / history.length).toFixed(1)
    : '0.0'

  return (
    <div className="panel p-3 flex flex-col gap-2">
      <div className="font-mono tracking-widest" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.2em' }}>PERFORMANCE</div>

      {/* Score + Rank row */}
      <div className="flex items-center gap-3">
        <RankBadge score={score}/>
        <div className="flex-1">
          <div className="font-mono" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.15em' }}>TOTAL SCORE</div>
          <div className="font-display font-black glow-amber" style={{ color:'var(--amber)', fontSize:'1.7rem', letterSpacing:'0.05em', lineHeight:1 }}>
            {score.toLocaleString()}
          </div>
          <div className="font-mono mt-0.5" style={{ color:'var(--text-muted)', fontSize:'8px' }}>
            STREAK: <span style={{ color:'var(--cyan)' }}>{bestStreak} ticks</span>
          </div>
        </div>
      </div>

      <div style={{ borderTop:'1px solid var(--border)', paddingTop:6 }}>
        <StatRow label="STABILITY"    value={`${stability}%`} color={stabilityColor} bar barPct={stability}/>
        <StatRow label="AVG DEVIATION" value={avgDeviation}   color="var(--cyan)"/>
        <StatRow label="RESPONSE TIME" value={`${avgResponse}ms`} color="var(--text-primary)"/>
        <StatRow label="UPTIME"        value={fmtUptime(uptime)} color="var(--text-primary)"/>
        <StatRow label="TOTAL TICKS"   value={totalTicks.toLocaleString()} color="var(--text-secondary)"/>
      </div>
    </div>
  )
}
