import React, { useState, useRef, useCallback } from 'react'
import { fmtDiff } from '../utils/helpers.js'

const TYPE_CFG = {
  obstacle: { color:'var(--red)',  label:'OBSTACLE CAPTURE' },
  magnetic: { color:'var(--blue)', label:'MAGNETIC EVENT'   },
}

function NoCapture() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-2" style={{ opacity:0.4 }}>
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
        <circle cx="12" cy="13" r="4"/>
      </svg>
      <span className="font-mono" style={{ color:'var(--text-muted)', fontSize:'9px', letterSpacing:'0.15em' }}>
        NO CAPTURE AVAILABLE
      </span>
    </div>
  )
}

export default function ImageViewer({ selEvent, latestImage }) {
  const [zoom,     setZoom]     = useState(1)
  const [offset,   setOffset]   = useState({ x:0, y:0 })
  const [dragging, setDragging] = useState(false)
  const [imgError, setImgError] = useState(false)
  const dragStart = useRef(null)

  const src = selEvent?.image
    ? `/images/${selEvent.image}`
    : latestImage
    ? `/images/${latestImage}`
    : null

  const cfg = TYPE_CFG[selEvent?.type] || { color:'var(--cyan)', label:'LATEST CAPTURE' }

  const onWheel = useCallback(e => {
    e.preventDefault()
    setZoom(z => Math.max(1, Math.min(6, z - e.deltaY * 0.005)))
  }, [])

  const onMouseDown = useCallback(e => {
    if (zoom <= 1) return
    setDragging(true)
    dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y }
  }, [zoom, offset])

  const onMouseMove = useCallback(e => {
    if (!dragging || !dragStart.current) return
    setOffset({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y })
  }, [dragging])

  const onMouseUp = useCallback(() => { setDragging(false); dragStart.current = null }, [])

  const reset = () => { setZoom(1); setOffset({ x:0, y:0 }) }

  return (
    <div className="panel flex flex-col h-full" style={{ overflow:'hidden' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 shrink-0"
        style={{ borderBottom:'1px solid var(--border)' }}>
        <div>
          <div className="font-mono tracking-widest" style={{ color:'var(--text-muted)', fontSize:'8px', letterSpacing:'0.2em' }}>IMAGE VIEWER</div>
          <div className="font-mono text-xs" style={{ color: cfg.color }}>
            {selEvent ? `${cfg.label} · ${fmtDiff(selEvent.time)}` : 'SELECT INCIDENT OR LATEST'}
            {selEvent?.distance != null && ` · ${selEvent.distance.toFixed(1)}cm`}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {zoom > 1 && (
            <button onClick={reset} className="font-mono text-xs px-2 py-0.5"
              style={{ color:'var(--cyan)', border:'1px solid var(--cyan)', background:'var(--cyan-glow)' }}>
              RESET
            </button>
          )}
          <div className="font-mono text-xs px-2 py-0.5"
            style={{ color:'var(--text-muted)', border:'1px solid var(--border)', background:'var(--bg-surface)' }}>
            {Math.round(zoom * 100)}%
          </div>
        </div>
      </div>

      <div className="font-mono px-3 py-1 shrink-0" style={{ fontSize:'8px', color:'var(--text-muted)', borderBottom:'1px solid var(--border)', background:'rgba(0,0,0,0.2)', letterSpacing:'0.1em' }}>
        SCROLL TO ZOOM · DRAG TO PAN
      </div>

      {/* Image area */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden"
        style={{ background:'var(--bg-void)', cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'default', userSelect:'none' }}
        onWheel={onWheel} onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}>

        {src && !imgError ? (
          <img src={src} alt="capture" draggable={false} onError={() => setImgError(true)}
            style={{
              maxWidth:'100%', maxHeight:'100%', objectFit:'contain',
              transform:`scale(${zoom}) translate(${offset.x/zoom}px, ${offset.y/zoom}px)`,
              transition: dragging ? 'none' : 'transform 0.1s ease',
            }}/>
        ) : (
          <NoCapture/>
        )}

        {/* Corner reticle marks */}
        {src && !imgError && (
          <>
            <div style={{ position:'absolute', top:8, left:8, width:16, height:16, borderTop:`1px solid ${cfg.color}`, borderLeft:`1px solid ${cfg.color}`, opacity:0.5 }}/>
            <div style={{ position:'absolute', top:8, right:8, width:16, height:16, borderTop:`1px solid ${cfg.color}`, borderRight:`1px solid ${cfg.color}`, opacity:0.5 }}/>
            <div style={{ position:'absolute', bottom:8, left:8, width:16, height:16, borderBottom:`1px solid ${cfg.color}`, borderLeft:`1px solid ${cfg.color}`, opacity:0.5 }}/>
            <div style={{ position:'absolute', bottom:8, right:8, width:16, height:16, borderBottom:`1px solid ${cfg.color}`, borderRight:`1px solid ${cfg.color}`, opacity:0.5 }}/>
          </>
        )}
      </div>
    </div>
  )
}
