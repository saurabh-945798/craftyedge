import { motion } from 'framer-motion'
import { FONT_FAMILIES, SHIRT_COLORS } from './constants'
import { Card, Input, Label, Select } from './ui'

function ShirtColorSwatches({ shirtColor, setShirtColor }) {
  return (
    <div className="mt-2 grid grid-cols-4 gap-2">
      {SHIRT_COLORS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => setShirtColor(option.value)}
          aria-label={`Set shirt color ${option.name}`}
          className={`group relative h-9 rounded-lg ring-offset-2 transition hover:scale-[1.03] focus:outline-none focus:ring-2 dark:ring-offset-slate-900 ${
            shirtColor === option.value ? 'ring-2 ring-slate-700 dark:ring-slate-200' : 'ring-1 ring-slate-200 dark:ring-slate-700'
          }`}
          style={{ backgroundColor: option.value }}
          title={option.name}
        >
          <span className="sr-only">{option.name}</span>
        </button>
      ))}
    </div>
  )
}

function LayerList({ layers, activeLayerId, onSelect, onDelete, onMoveBackward, onMoveForward }) {
  return (
    <div className="space-y-2">
      {layers.map((layer, index) => (
        <div
          key={layer.id}
          className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
            activeLayerId === layer.id ? 'border-slate-900 dark:border-slate-200' : 'border-slate-200 dark:border-slate-700'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelect(layer.id)}
            className="text-left text-sm text-slate-700 transition hover:text-slate-900 dark:text-slate-200 dark:hover:text-white"
          >
            {index + 1}. {layer.type === 'text' ? layer.text || 'Text Layer' : 'Logo Layer'}
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onMoveBackward(layer.id)}
              className="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Send backward"
            >
              -
            </button>
            <button
              type="button"
              onClick={() => onMoveForward(layer.id)}
              className="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Bring forward"
            >
              +
            </button>
            {layers.length > 1 ? (
              <button
                type="button"
                onClick={() => onDelete(layer.id)}
                className="rounded-lg px-2 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                Remove
              </button>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  )
}

function ControlsPanel({
  config,
  layers,
  activeLayerId,
  setActiveLayerId,
  onChangeConfig,
  onUpdateLayer,
  onAddTextLayer,
  onAddLogoLayer,
  onDeleteLayer,
  onMoveLayerBackward,
  onMoveLayerForward,
  snapToGrid,
  setSnapToGrid,
  showGrid,
  setShowGrid,
  exportDpi,
  setExportDpi,
  presetName,
  setPresetName,
  presets,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
}) {
  const MotionDiv = motion.div
  const activeLayer = layers.find((item) => item.id === activeLayerId) ?? layers[0]
  const setConfigField = (key, value) => onChangeConfig((prev) => ({ ...prev, [key]: value }))
  const setLayerField = (key, value) => onUpdateLayer(activeLayer.id, { [key]: value })

  return (
    <MotionDiv
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.05 }}
      className="space-y-4"
    >
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <Label>Layers</Label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onAddTextLayer}
              className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              + Text
            </button>
            <label className="cursor-pointer rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
              + Logo
              <input type="file" accept="image/*" className="hidden" onChange={onAddLogoLayer} />
            </label>
          </div>
        </div>
        <LayerList
          layers={layers}
          activeLayerId={activeLayer.id}
          onSelect={setActiveLayerId}
          onDelete={onDeleteLayer}
          onMoveBackward={onMoveLayerBackward}
          onMoveForward={onMoveLayerForward}
        />
      </Card>

      <Card>
        <Label>T-shirt Color</Label>
        <ShirtColorSwatches shirtColor={config.shirtColor} setShirtColor={(value) => setConfigField('shirtColor', value)} />
      </Card>

      {activeLayer.type === 'text' ? (
        <>
          <Card>
            <Label>Text Content</Label>
            <Input
              type="text"
              value={activeLayer.text}
              maxLength={48}
              placeholder="Type your slogan"
              onChange={(event) => setLayerField('text', event.target.value)}
            />
          </Card>

          <Card>
            <Label>Font Family</Label>
            <Select value={activeLayer.fontFamily} onChange={(event) => setLayerField('fontFamily', event.target.value)}>
              {FONT_FAMILIES.map((font) => (
                <option key={font.label} value={font.value}>
                  {font.label}
                </option>
              ))}
            </Select>
          </Card>

          <Card>
            <div className="mb-3 flex items-center justify-between">
              <Label>Font Size</Label>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{activeLayer.fontSize}px</span>
            </div>
            <Input
              type="range"
              min={16}
              max={70}
              value={activeLayer.fontSize}
              onChange={(event) => setLayerField('fontSize', Number(event.target.value))}
              className="h-2 cursor-pointer appearance-none bg-slate-200 dark:bg-slate-700"
            />
          </Card>

          <Card>
            <Label>Text Color</Label>
            <div className="flex items-center gap-3">
              <Input
                type="color"
                value={activeLayer.color}
                onChange={(event) => setLayerField('color', event.target.value)}
                className="h-11 w-14 cursor-pointer p-1"
              />
              <Input
                type="text"
                value={activeLayer.color}
                onChange={(event) => setLayerField('color', event.target.value)}
                className="font-mono text-xs uppercase"
              />
            </div>
          </Card>
        </>
      ) : (
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <Label>Logo Size</Label>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{activeLayer.size}%</span>
          </div>
          <Input
            type="range"
            min={12}
            max={50}
            value={activeLayer.size}
            onChange={(event) => setLayerField('size', Number(event.target.value))}
            className="h-2 cursor-pointer appearance-none bg-slate-200 dark:bg-slate-700"
          />
        </Card>
      )}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <Label>Rotation</Label>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{activeLayer.rotation}deg</span>
        </div>
        <Input
          type="range"
          min={-180}
          max={180}
          value={activeLayer.rotation}
          onChange={(event) => setLayerField('rotation', Number(event.target.value))}
          className="h-2 cursor-pointer appearance-none bg-slate-200 dark:bg-slate-700"
        />
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <Label>Opacity</Label>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{activeLayer.opacity}%</span>
        </div>
        <Input
          type="range"
          min={10}
          max={100}
          value={activeLayer.opacity}
          onChange={(event) => setLayerField('opacity', Number(event.target.value))}
          className="h-2 cursor-pointer appearance-none bg-slate-200 dark:bg-slate-700"
        />
      </Card>

      <Card>
        <Label>Print Area Tools</Label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setShowGrid((prev) => !prev)}
            className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
              showGrid
                ? 'bg-slate-900 text-white dark:bg-slate-200 dark:text-slate-900'
                : 'border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {showGrid ? 'Grid On' : 'Grid Off'}
          </button>
          <button
            type="button"
            onClick={() => setSnapToGrid((prev) => !prev)}
            className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
              snapToGrid
                ? 'bg-slate-900 text-white dark:bg-slate-200 dark:text-slate-900'
                : 'border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {snapToGrid ? 'Snap On' : 'Snap Off'}
          </button>
        </div>
      </Card>

      <Card>
        <Label>High-Res Export</Label>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="w-20 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">DPI</span>
            <Input type="number" min={72} max={600} value={exportDpi} onChange={(event) => setExportDpi(Number(event.target.value) || 300)} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Export uses fixed 12x16 inch canvas at selected DPI.</p>
        </div>
      </Card>

      <Card>
        <Label>Design Presets</Label>
        <div className="space-y-3">
          <div className="flex gap-2">
            <Input type="text" value={presetName} onChange={(event) => setPresetName(event.target.value)} placeholder="Preset name" />
            <button
              type="button"
              onClick={onSavePreset}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              Save
            </button>
          </div>
          <div className="space-y-2">
            {presets.length ? (
              presets.map((preset) => (
                <div key={preset.id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700">
                  <span className="text-sm text-slate-700 dark:text-slate-200">{preset.name}</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => onLoadPreset(preset.id)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePreset(preset.id)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">No presets yet. Save your first design.</p>
            )}
          </div>
        </div>
      </Card>
    </MotionDiv>
  )
}

export default ControlsPanel
