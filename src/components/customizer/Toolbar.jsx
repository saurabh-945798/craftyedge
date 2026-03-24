import { motion } from 'framer-motion'

function Toolbar({ darkMode, setDarkMode, price, onReset, onExport, exporting }) {
  const MotionHeader = motion.header

  return (
    <MotionHeader
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200/70 bg-white/85 p-4 shadow-sm backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/70 sm:mb-8 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          Custom Studio
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
          Design Your Signature Tee
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
          ${price.toFixed(2)}
        </div>
        <button
          type="button"
          onClick={onReset}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus:ring-slate-600"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={onExport}
          disabled={exporting}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-70 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus:ring-slate-600"
        >
          {exporting ? 'Exporting...' : 'Download PNG'}
        </button>
        <button
          type="button"
          onClick={() => setDarkMode((prev) => !prev)}
          className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
        >
          {darkMode ? 'Light' : 'Dark'}
        </button>
      </div>
    </MotionHeader>
  )
}

export default Toolbar
