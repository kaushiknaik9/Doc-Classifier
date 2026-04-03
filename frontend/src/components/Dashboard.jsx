import React from 'react'
import TopBar            from './TopBar.jsx'
import MetricCard        from './MetricCard.jsx'
import PidChart          from './PidChart.jsx'
import TrackVisualizer   from './TrackVisualizer.jsx'
import ThreatMeter       from './ThreatMeter.jsx'
import MotorPanel        from './MotorPanel.jsx'
import EventList         from './EventList.jsx'
import ImageViewer       from './ImageViewer.jsx'
import ScorePanel        from './ScorePanel.jsx'
import PidControls       from './PidControls.jsx'
import AlertToast        from './AlertToast.jsx'
import { useSystem }     from '../hooks/useSystem.js'

export default function Dashboard() {
  const {
    connected, simMode,
    data, history,
    events, selEvent, setSelEvent,
    score, bestStreak,
    alerts,
    sendControl,
  } = useSystem()

  const d = data || {}

  // Latest image from events
  const latestImage = events.find(e => e.image)?.image ?? null

  const irLColor = d.ir_left  === 0 ? 'var(--green)' : 'var(--text-muted)'
  const irRColor = d.ir_right === 0 ? 'var(--green)' : 'var(--text-muted)'

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background:'var(--bg-void)' }}>
      {/* CRT atmosphere */}
      <div className="crt-overlay"/>
      <div className="crt-scanline"/>

      {/* Top bar */}
      <TopBar
        data={d}
        connected={connected}
        simMode={simMode}
        score={score}
        bestStreak={bestStreak}
        onStart={() => sendControl({ action:'start' })}
        onStop={() => sendControl({ action:'stop' })}
      />

      {/* Alert toasts */}
      <AlertToast alerts={alerts}/>

      {/* ══════ MAIN GRID ══════
          Layout (3 columns):
          ┌──────────┬──────────┬────────────┐
          │  metrics (4 cards)  │ threat     │
          ├──────────┬──────────┤            │
          │ pid chart│ track viz│ motor      │
          ├──────────┴──────────┼────────────┤
          │ events              │ image      │
          │                     │            │
          │ pid controls        │            │
          │ score               │            │
          └─────────────────────┴────────────┘
      */}
      <div className="flex-1 overflow-hidden p-3 gap-3"
        style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gridTemplateRows:'auto auto 1fr', gap:10 }}>

        {/* ── Row 1: 4 metric cards + threat meter ── */}
        {/* Metric cards span 2 cols, 2x2 sub-grid */}
        <div style={{ gridColumn:'1 / 3', display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:10 }}>
          <MetricCard
            label="DISTANCE"
            value={d.distance?.toFixed(1) ?? '—'}
            unit="cm"
            color={d.distance != null && d.distance < 25 ? 'var(--red)' : 'var(--cyan)'}
            sub={d.distance != null && d.distance < 25 ? '⚠ OBSTACLE RANGE' : 'CLEAR'}
          />
          <MetricCard
            label="MAGNETIC"
            value={d.magnetic ? 'ACTIVE' : 'NONE'}
            unit=""
            color={d.magnetic ? 'var(--blue)' : 'var(--green)'}
            sub={d.magnetic ? 'HALL SENSOR TRIGGERED' : 'NO FIELD DETECTED'}
          />
          <MetricCard
            label="IR LEFT"
            value={d.ir_left === 0 ? 'ON LINE' : 'OFF LINE'}
            unit=""
            color={irLColor}
            sub={`PIN 29 · RAW: ${d.ir_left ?? '—'}`}
          />
          <MetricCard
            label="IR RIGHT"
            value={d.ir_right === 0 ? 'ON LINE' : 'OFF LINE'}
            unit=""
            color={irRColor}
            sub={`PIN 37 · RAW: ${d.ir_right ?? '—'}`}
          />
        </div>

        {/* Threat meter, col 3 row 1 */}
        <div style={{ gridColumn:3, gridRow:1 }}>
          <ThreatMeter error={d.error} distance={d.distance}/>
        </div>

        {/* ── Row 2: PID chart + Track viz col 1-2, Motor col 3 ── */}
        <div style={{ gridColumn:1, gridRow:2 }}>
          <PidChart history={history} data={d}/>
        </div>

        <div style={{ gridColumn:2, gridRow:2 }}>
          <TrackVisualizer history={history} data={d}/>
        </div>

        <div style={{ gridColumn:3, gridRow:2 }}>
          <MotorPanel motorLeft={d.motor_left} motorRight={d.motor_right}/>
        </div>

        {/* ── Row 3: Left column (events + pid controls + score), Right = image ── */}
        <div style={{ gridColumn:'1 / 3', gridRow:3, display:'grid', gridTemplateColumns:'1fr 1fr', gridTemplateRows:'1fr auto auto', gap:10, minHeight:0 }}>
          {/* Events — tall */}
          <div style={{ gridRow:'1 / 4', overflow:'hidden' }}>
            <EventList events={events} selEvent={selEvent} onSelect={setSelEvent}/>
          </div>

          {/* Score */}
          <div style={{ gridColumn:2, gridRow:1 }}>
            <ScorePanel data={d} history={history} score={score} bestStreak={bestStreak}/>
          </div>

          {/* PID Controls */}
          <div style={{ gridColumn:2, gridRow:2 }}>
            <PidControls onSend={sendControl}/>
          </div>

          {/* Footer status bar */}
          <div style={{ gridColumn:2, gridRow:3, alignSelf:'end' }}>
            <div className="flex items-center justify-between px-3 py-1.5 font-mono"
              style={{ background:'var(--bg-panel)', border:'1px solid var(--border)', fontSize:'9px', color:'var(--text-muted)', letterSpacing:'0.1em' }}>
              <span>FRAMES: {history.length}</span>
              <span>INTERVAL: 500ms</span>
              <span>TS: {d.timestamp ? new Date(d.timestamp).toISOString().slice(11,23) : '—'}</span>
            </div>
          </div>
        </div>

        {/* Image viewer — col 3 row 3 */}
        <div style={{ gridColumn:3, gridRow:3, minHeight:0 }}>
          <ImageViewer selEvent={selEvent} latestImage={latestImage}/>
        </div>
      </div>
    </div>
  )
}
