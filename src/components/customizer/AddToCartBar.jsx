import { motion } from 'framer-motion'

function AddToCartBar({ onAddToCart, inCart }) {
  const MotionDiv = motion.div

  return (
    <MotionDiv
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.15 }}
      className="rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-sm backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/70"
    >
      <button
        type="button"
        onClick={onAddToCart}
        className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-blue-500 px-4 py-3 text-sm font-semibold text-white transition hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-70 dark:focus:ring-blue-800"
        disabled={inCart}
      >
        {inCart ? 'Added to Cart' : 'Add to Cart'}
      </button>
    </MotionDiv>
  )
}

export default AddToCartBar
