// No external deps — simple incremental id
let _eid = 1
export const uid = () => `e_${_eid++}_${Date.now()}`

// PID simulation state
let _err   = 0
let _dist  = 38
let _ticks = 0
let _cleanStreak = 0
const _T0 = Date.now()

export function generateDummyState() {
  _ticks++
  // Smooth error with occasional sharp deviations
  _err += (Math.random() - 0.5) * 10
  _err *= 0.88
  if (Math.random() < 0.02) _err = (Math.random() > 0.5 ? 1 : -1) * (20 + Math.random() * 30)
  _err = Math.max(-60, Math.min(60, _err))

  // Distance: mostly clear, brief obstacle every ~15s
  const t = (Date.now() - _T0) / 1000
  _dist = 40 + 25 * Math.sin(t * 0.25)
  if ((t % 18) < 2) _dist = 8 + (t % 2) * 8

  const pid = _err * 0.4 + (Math.random() - 0.5) * 4
  const ml  = 18 - pid
  const mr  = 18 + pid
  const irL = _err < -20 ? 0 : 1
  const irR = _err >  20 ? 0 : 1
  if (Math.abs(_err) < 3) _cleanStreak++ ; else _cleanStreak = 0

  return {
    status:      'running',
    distance:    parseFloat(_dist.toFixed(1)),
    magnetic:    false,
    ir_left:     irL,
    ir_right:    irR,
    error:       parseFloat(_err.toFixed(2)),
    pid:         parseFloat(pid.toFixed(2)),
    motor_left:  parseFloat(ml.toFixed(1)),
    motor_right: parseFloat(mr.toFixed(1)),
    timestamp:   Date.now(),
    uptime_s:    Math.floor(t),
    total_ticks: _ticks,
    clean_ticks: _cleanStreak,
  }
}

const DUMMY_EVENTS = [
  { id: uid(), type: 'obstacle', time: Date.now() - 42000, distance: 11.2, image: null },
  { id: uid(), type: 'magnetic', time: Date.now() - 28000, distance: null, image: null },
  { id: uid(), type: 'obstacle', time: Date.now() - 9000,  distance: 7.8,  image: null },
]

let _dummyEvtTimer = null
let _dummyEvtCb = null

export function startDummyEvents(cb) {
  _dummyEvtCb = cb
  _dummyEvtTimer = setInterval(() => {
    if (Math.random() < 0.3) {
      const type = Math.random() < 0.6 ? 'obstacle' : 'magnetic'
      cb({
        id:       uid(),
        type,
        time:     Date.now(),
        distance: type === 'obstacle' ? parseFloat((6 + Math.random() * 18).toFixed(1)) : null,
        image:    null,
      })
    }
  }, 7000)
}

export function stopDummyEvents() {
  clearInterval(_dummyEvtTimer)
}

export { DUMMY_EVENTS }
