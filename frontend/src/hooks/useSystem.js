import { useState, useEffect, useRef, useCallback } from 'react'
import axios from 'axios'
import { generateDummyState, DUMMY_EVENTS, startDummyEvents, stopDummyEvents, uid } from '../data/dummyData.js'
import { scoreFromState } from '../utils/helpers.js'

const MAX_HISTORY = 60
const POLL_MS     = 500

export function useSystem() {
  const [connected,   setConnected]   = useState(false)
  const [simMode,     setSimMode]     = useState(false)
  const [data,        setData]        = useState(null)
  const [history,     setHistory]     = useState([])
  const [events,      setEvents]      = useState(DUMMY_EVENTS)
  const [selEvent,    setSelEvent]    = useState(null)
  const [score,       setScore]       = useState(0)
  const [bestStreak,  setBestStreak]  = useState(0)
  const [alerts,      setAlerts]      = useState([])  // toast-like

  const failRef   = useRef(0)
  const pollRef   = useRef(null)
  const scoreRef  = useRef(0)

  // ── push to history ring buffer ──
  const pushHistory = useCallback((d) => {
    setHistory(prev => {
      const next = [...prev, d]
      return next.length > MAX_HISTORY ? next.slice(-MAX_HISTORY) : next
    })
  }, [])

  // ── push event ──
  const pushEvent = useCallback((evt) => {
    setEvents(prev => [evt, ...prev].slice(0, 150))
    pushAlert(evt.type === 'obstacle' ? `OBSTACLE DETECTED — ${evt.distance?.toFixed(1)} cm` : 'MAGNETIC FIELD DETECTED', evt.type === 'obstacle' ? 'red' : 'amber')
  }, [])

  // ── toast alerts ──
  function pushAlert(msg, color = 'amber') {
    const id = Date.now()
    setAlerts(prev => [...prev, { id, msg, color }])
    setTimeout(() => setAlerts(prev => prev.filter(a => a.id !== id)), 4000)
  }

  // ── fetch real backend ──
  const fetchData = useCallback(async () => {
    try {
      const [dr, er] = await Promise.all([
        axios.get('/data',   { timeout: 400 }),
        axios.get('/events', { timeout: 400, params: { n: 50 } }),
      ])
      setConnected(true)
      setSimMode(false)
      failRef.current = 0

      const d = dr.data
      setData(d)
      pushHistory(d)

      // Merge new events (by id)
      setEvents(prev => {
        const existing = new Set(prev.map(e => e.id))
        const fresh    = (er.data || []).filter(e => !existing.has(e.id))
        if (!fresh.length) return prev
        const merged = [...fresh, ...prev].slice(0, 150)
        fresh.forEach(e => pushAlert(
          e.type === 'obstacle' ? `OBSTACLE @ ${e.distance?.toFixed(1)}cm` : 'MAGNETIC FIELD',
          e.type === 'obstacle' ? 'red' : 'amber'
        ))
        return merged
      })

      // Gamification score
      scoreRef.current = scoreFromState(d, scoreRef.current)
      setScore(scoreRef.current)
      if (d.clean_ticks > (bestStreak)) setBestStreak(d.clean_ticks)

    } catch {
      failRef.current += 1
      if (failRef.current >= 3) {
        setConnected(false)
        setSimMode(true)
      }
    }
  }, [pushHistory, bestStreak])

  // ── simulation tick ──
  const tickSim = useCallback(() => {
    const d = generateDummyState()
    setData(d)
    pushHistory(d)
    scoreRef.current = scoreFromState(d, scoreRef.current)
    setScore(scoreRef.current)
    if (d.clean_ticks > bestStreak) setBestStreak(d.clean_ticks)
  }, [pushHistory, bestStreak])

  // ── polling ──
  useEffect(() => {
    fetchData() // initial probe
    pollRef.current = setInterval(() => {
      if (simMode) tickSim()
      else         fetchData()
    }, POLL_MS)
    return () => clearInterval(pollRef.current)
  }, [fetchData, tickSim, simMode])

  // ── dummy events ──
  useEffect(() => {
    if (simMode) {
      startDummyEvents(pushEvent)
      return () => stopDummyEvents()
    }
  }, [simMode, pushEvent])

  // ── control actions ──
  const sendControl = useCallback(async (body) => {
    if (simMode) {
      pushAlert(`[SIM] ${body.action?.toUpperCase()} — backend offline`, 'amber')
      return
    }
    try {
      await axios.post('/control', body)
    } catch {
      pushAlert('Control command failed', 'red')
    }
  }, [simMode])

  return {
    connected, simMode,
    data: data || history[history.length - 1] || null,
    history, events, selEvent, setSelEvent,
    score, bestStreak,
    alerts,
    sendControl,
  }
}
