import { useEffect, useMemo, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import AddToCartBar from './AddToCartBar'
import ControlsPanel from './ControlsPanel'
import TshirtPreview from './TshirtPreview'
import Toolbar from './Toolbar'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useLocalStorageState } from '../../hooks/useLocalStorageState'

const BASE_PRICE = 26

function createTextLayer(partial = {}) {
  return {
    id: crypto.randomUUID(),
    type: 'text',
    text: 'LIMITLESS',
    fontSize: 34,
    color: '#ffffff',
    fontFamily: 'Inter, system-ui, sans-serif',
    x: 50,
    y: 50,
    rotation: 0,
    opacity: 100,
    ...partial,
  }
}

function createLogoLayer(src) {
  return {
    id: crypto.randomUUID(),
    type: 'logo',
    src,
    x: 50,
    y: 50,
    size: 26,
    rotation: 0,
    opacity: 100,
  }
}

function normalizeLayer(layer) {
  if (layer.type === 'logo') {
    return {
      ...createLogoLayer(layer.src),
      ...layer,
      rotation: Number.isFinite(layer.rotation) ? layer.rotation : 0,
      opacity: Number.isFinite(layer.opacity) ? layer.opacity : 100,
    }
  }
  return {
    ...createTextLayer(),
    ...layer,
    rotation: Number.isFinite(layer.rotation) ? layer.rotation : 0,
    opacity: Number.isFinite(layer.opacity) ? layer.opacity : 100,
  }
}

const defaultConfig = {
  shirtColor: '#111827',
}

function calculatePrice(layers) {
  let nextPrice = BASE_PRICE
  const textLayers = layers.filter((layer) => layer.type === 'text')
  const logoLayers = layers.filter((layer) => layer.type === 'logo')
  const textCharCount = textLayers.reduce((total, layer) => total + layer.text.length, 0)
  if (textCharCount > 18) nextPrice += 2.5
  if (logoLayers.length) nextPrice += 3
  if (layers.length > 1) nextPrice += 1.5 * (layers.length - 1)
  return nextPrice
}

function CustomizerPage() {
  const [config, setConfig] = useLocalStorageState('tee-config-v1', defaultConfig)
  const [layers, setLayers] = useLocalStorageState('tee-layers-v1', [createTextLayer()])
  const [activeLayerId, setActiveLayerId] = useLocalStorageState('tee-active-layer-v1', '')
  const [darkMode, setDarkMode] = useLocalStorageState('tee-dark-v1', false)
  const [showGrid, setShowGrid] = useLocalStorageState('tee-grid-v1', true)
  const [snapToGrid, setSnapToGrid] = useLocalStorageState('tee-snap-v1', true)
  const [exportDpi, setExportDpi] = useLocalStorageState('tee-export-dpi-v1', 300)
  const [presets, setPresets] = useLocalStorageState('tee-presets-v1', [])
  const [inCart, setInCart] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [presetName, setPresetName] = useState('')
  const debouncedLayers = useDebouncedValue(layers, 150)
  const designRef = useRef(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  useEffect(() => {
    if (!layers.length) {
      const base = createTextLayer()
      setLayers([base])
      setActiveLayerId(base.id)
      return
    }
    const normalized = layers.map(normalizeLayer)
    if (JSON.stringify(normalized) !== JSON.stringify(layers)) {
      setLayers(normalized)
      return
    }
    if (!activeLayerId || !layers.some((layer) => layer.id === activeLayerId)) {
      setActiveLayerId(layers[0].id)
    }
  }, [activeLayerId, layers, setActiveLayerId, setLayers])

  const livePrice = useMemo(() => calculatePrice(layers), [layers])

  const updateLayer = (id, patch) => {
    setLayers((prev) => prev.map((layer) => (layer.id === id ? { ...layer, ...patch } : layer)))
  }

  const addTextLayer = () => {
    const layer = createTextLayer({ text: 'NEW TEXT', y: 35 + (layers.length % 3) * 12, fontSize: 28 })
    setLayers((prev) => [...prev, layer])
    setActiveLayerId(layer.id)
  }

  const addLogoLayer = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const layer = createLogoLayer(String(reader.result))
      setLayers((prev) => [...prev, layer])
      setActiveLayerId(layer.id)
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const deleteLayer = (id) => {
    setLayers((prev) => {
      if (prev.length === 1) return prev
      return prev.filter((layer) => layer.id !== id)
    })
  }

  const moveLayerForward = (id) => {
    setLayers((prev) => {
      const index = prev.findIndex((layer) => layer.id === id)
      if (index === -1 || index === prev.length - 1) return prev
      const next = [...prev]
      const current = next[index]
      next[index] = next[index + 1]
      next[index + 1] = current
      return next
    })
  }

  const moveLayerBackward = (id) => {
    setLayers((prev) => {
      const index = prev.findIndex((layer) => layer.id === id)
      if (index <= 0) return prev
      const next = [...prev]
      const current = next[index]
      next[index] = next[index - 1]
      next[index - 1] = current
      return next
    })
  }

  const handleReset = () => {
    setConfig(defaultConfig)
    const base = createTextLayer()
    setLayers([base])
    setActiveLayerId(base.id)
    setShowGrid(true)
    setSnapToGrid(true)
    setInCart(false)
  }

  const handleAddToCart = () => {
    setInCart(true)
    window.setTimeout(() => setInCart(false), 2200)
  }

  const handleExport = async () => {
    if (!designRef.current) return
    try {
      setExporting(true)
      const rawDataUrl = await toPng(designRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: 'transparent',
      })
      const fixedWidth = Math.round(12 * exportDpi)
      const fixedHeight = Math.round(16 * exportDpi)
      const source = new Image()
      source.src = rawDataUrl
      await new Promise((resolve, reject) => {
        source.onload = resolve
        source.onerror = reject
      })
      const canvas = document.createElement('canvas')
      canvas.width = fixedWidth
      canvas.height = fixedHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.clearRect(0, 0, fixedWidth, fixedHeight)
      ctx.drawImage(source, 0, 0, fixedWidth, fixedHeight)
      const dataUrl = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.download = `custom-tshirt-design-${exportDpi}dpi.png`
      link.href = dataUrl
      link.click()
    } finally {
      setExporting(false)
    }
  }

  const handleSavePreset = () => {
    const name = presetName.trim()
    if (!name) return
    const preset = {
      id: crypto.randomUUID(),
      name,
      config,
      layers,
      activeLayerId,
      showGrid,
      snapToGrid,
      exportDpi,
      darkMode,
    }
    setPresets((prev) => [preset, ...prev].slice(0, 12))
    setPresetName('')
  }

  const handleLoadPreset = (id) => {
    const preset = presets.find((item) => item.id === id)
    if (!preset) return
    setConfig(preset.config)
    setLayers(preset.layers)
    setActiveLayerId(preset.activeLayerId || preset.layers[0]?.id || '')
    setShowGrid(Boolean(preset.showGrid))
    setSnapToGrid(Boolean(preset.snapToGrid))
    setExportDpi(Number(preset.exportDpi) || 300)
    setDarkMode(Boolean(preset.darkMode))
  }

  const handleDeletePreset = (id) => {
    setPresets((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-slate-200 px-4 py-6 text-slate-900 transition-colors dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-100 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl">
        <Toolbar
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          price={livePrice}
          onReset={handleReset}
          onExport={handleExport}
          exporting={exporting}
        />

        <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="space-y-6">
            <TshirtPreview
              shirtColor={config.shirtColor}
              layers={debouncedLayers}
              activeLayerId={activeLayerId}
              setActiveLayerId={setActiveLayerId}
              onLayerMove={updateLayer}
              showGrid={showGrid}
              snapToGrid={snapToGrid}
              designRef={designRef}
            />
            <AddToCartBar onAddToCart={handleAddToCart} inCart={inCart} />
          </div>

          <ControlsPanel
            config={config}
            layers={layers}
            activeLayerId={activeLayerId}
            setActiveLayerId={setActiveLayerId}
            onChangeConfig={setConfig}
            onUpdateLayer={updateLayer}
            onAddTextLayer={addTextLayer}
            onAddLogoLayer={addLogoLayer}
            onDeleteLayer={deleteLayer}
            onMoveLayerBackward={moveLayerBackward}
            onMoveLayerForward={moveLayerForward}
            snapToGrid={snapToGrid}
            setSnapToGrid={setSnapToGrid}
            showGrid={showGrid}
            setShowGrid={setShowGrid}
            exportDpi={exportDpi}
            setExportDpi={setExportDpi}
            presetName={presetName}
            setPresetName={setPresetName}
            presets={presets}
            onSavePreset={handleSavePreset}
            onLoadPreset={handleLoadPreset}
            onDeletePreset={handleDeletePreset}
          />
        </div>
      </div>
    </main>
  )
}

export default CustomizerPage
