export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

export function fmtTime(ms) {
  if (!ms) return '--:--:--'
  const d = new Date(ms)
  return d.toLocaleTimeString('en-US', { hour12: false })
}

export function fmtDiff(ms) {
  if (!ms) return '—'
  const s = Math.floor((Date.now() - ms) / 1000)
  if (s < 60)   return `${s}s ago`
  if (s < 3600) return `${Math.floor(s/60)}m ${s%60}s ago`
  return `${Math.floor(s/3600)}h ago`
}

export function fmtUptime(s) {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = s % 60
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`
  return `${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`
}

export function stabilityPct(totalTicks, cleanTicks) {
  if (!totalTicks) return 100
  return Math.round((cleanTicks / totalTicks) * 100)
}

export function threatLevel(error, distance) {
  const absErr = Math.abs(error ?? 0)
  const dist   = distance ?? 999
  if (dist < 15 || absErr > 45) return { level: 4, label: 'CRITICAL', color: 'var(--red)',   bg: 'var(--red-glow)' }
  if (dist < 25 || absErr > 28) return { level: 3, label: 'HIGH',     color: 'var(--amber)', bg: 'var(--amber-glow)' }
  if (absErr > 12)               return { level: 2, label: 'MODERATE', color: '#eab308',      bg: 'rgba(234,179,8,0.1)' }
  if (absErr > 4)                return { level: 1, label: 'LOW',      color: 'var(--cyan)',  bg: 'var(--cyan-glow)' }
  return                                { level: 0, label: 'NOMINAL',  color: 'var(--green)', bg: 'var(--green-glow)' }
}

export function scoreFromState(state, prevScore) {
  if (!state || state.status !== 'running') return prevScore
  const { error, distance, total_ticks } = state
  if (!total_ticks) return prevScore
  const absErr = Math.abs(error ?? 0)
  const distOk = (distance ?? 99) > 25
  // +10 per clean tick, penalty on high error, bonus per 100 ticks
  let delta = 0
  if (absErr < 3 && distOk)  delta = 10
  else if (absErr < 10)      delta = 3
  else if (absErr > 35)      delta = -5
  return Math.max(0, prevScore + delta)
}

export function motorPct(v) {
  return Math.round(clamp(Math.abs(v ?? 0) / 35, 0, 1) * 100)
}
