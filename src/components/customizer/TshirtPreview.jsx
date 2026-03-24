import { motion } from 'framer-motion'
import { PRINT_AREA } from './constants'

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function snap(value, step) {
  return Math.round(value / step) * step
}

function TshirtPreview({
  shirtColor,
  layers,
  activeLayerId,
  setActiveLayerId,
  onLayerMove,
  showGrid,
  snapToGrid,
  designRef,
}) {
  const MotionSection = motion.section
  const MotionDiv = motion.div

  return (
    <MotionSection
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-sm backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/70 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Live Preview</h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">Drag layers within print area</span>
      </div>

      <div ref={designRef} className="relative mx-auto aspect-[4/5] w-full max-w-[430px]">
        <svg viewBox="0 0 520 600" className="h-full w-full drop-shadow-[0_22px_40px_rgba(15,23,42,0.22)]">
          <defs>
            <linearGradient id="fabricGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={shirtColor} stopOpacity="0.95" />
              <stop offset="100%" stopColor={shirtColor} stopOpacity="0.8" />
            </linearGradient>
          </defs>
          <path
            d="M159 92 212 57h96l53 35 80 57-44 89-39-21v299c0 18-14 33-32 33H194c-18 0-32-15-32-33V217l-39 21-44-89z"
            fill="url(#fabricGradient)"
          />
          <path d="M212 57c7 38 89 37 96 0" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="7" strokeLinecap="round" />
          <path d="M162 218h196" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
        </svg>

        <div
          className="pointer-events-none absolute rounded-xl border border-dashed border-white/35"
          style={{
            left: `${PRINT_AREA.left}%`,
            top: `${PRINT_AREA.top}%`,
            width: `${PRINT_AREA.width}%`,
            height: `${PRINT_AREA.height}%`,
            backgroundImage: showGrid
              ? 'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)'
              : 'none',
            backgroundSize: showGrid ? '14px 14px' : 'auto',
          }}
        />

        {layers.map((layer) => (
          <MotionDiv
            key={layer.id}
            drag
            dragMomentum={false}
            dragElastic={0}
            dragConstraints={{ left: -120, right: 120, top: -120, bottom: 120 }}
            whileDrag={{ scale: 1.03, cursor: 'grabbing' }}
            onMouseDown={() => setActiveLayerId(layer.id)}
            onDragEnd={(event) => {
              const root = event.currentTarget.parentElement?.getBoundingClientRect()
              if (!root) return
              const pointX = clamp(((event.clientX - root.left) / root.width) * 100, PRINT_AREA.left, PRINT_AREA.left + PRINT_AREA.width)
              const pointY = clamp(((event.clientY - root.top) / root.height) * 100, PRINT_AREA.top, PRINT_AREA.top + PRINT_AREA.height)
              const relX = ((pointX - PRINT_AREA.left) / PRINT_AREA.width) * 100
              const relY = ((pointY - PRINT_AREA.top) / PRINT_AREA.height) * 100
              const gridStep = 100 / 12
              onLayerMove(layer.id, {
                x: snapToGrid ? snap(relX, gridStep) : relX,
                y: snapToGrid ? snap(relY, gridStep) : relY,
              })
            }}
            className={`absolute cursor-grab select-none ${
              activeLayerId === layer.id ? 'ring-1 ring-sky-300 ring-offset-2 dark:ring-sky-400' : ''
            }`}
            style={{
              left: `${PRINT_AREA.left + (layer.x / 100) * PRINT_AREA.width}%`,
              top: `${PRINT_AREA.top + (layer.y / 100) * PRINT_AREA.height}%`,
              transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
              opacity: layer.opacity / 100,
            }}
          >
            {layer.type === 'text' ? (
              <div
                className="rounded-md border border-dashed border-white/25 px-2 py-1 text-center font-semibold tracking-wide"
                style={{
                  color: layer.color,
                  fontSize: `${layer.fontSize}px`,
                  fontFamily: layer.fontFamily,
                  textShadow: '0 2px 8px rgba(0,0,0,0.35)',
                }}
              >
                {layer.text || 'TEXT'}
              </div>
            ) : (
              <img
                src={layer.src}
                alt="Logo layer"
                style={{ width: `${layer.size}%`, minWidth: '56px', maxWidth: '180px' }}
                className="pointer-events-none object-contain"
              />
            )}
          </MotionDiv>
        ))}
      </div>
    </MotionSection>
  )
}

export default TshirtPreview
