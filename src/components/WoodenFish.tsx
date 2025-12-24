import { motion } from 'framer-motion'

interface Props {
  onClick: () => void
  clickCount: number
}

export default function WoodenFish({ onClick, clickCount }: Props) {
  const base = import.meta.env.BASE_URL || './'
  const primarySrc = `${base}wooden-fish.png`
  const secondarySrc = `${base}木鱼.png`
  const fallbackFish = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><radialGradient id="g" cx="50%" cy="45%" r="70%"><stop offset="0%" stop-color="%23d6b074"/><stop offset="70%" stop-color="%23c09050"/><stop offset="100%" stop-color="%23a07040"/></radialGradient></defs><circle cx="60" cy="60" r="52" fill="url(%23g)" stroke="%232A2F2A" stroke-width="6"/><path d="M35 60 q25 -20 50 0 q-25 20 -50 0" fill="none" stroke="%23f2e2c0" stroke-width="5" stroke-linecap="round"/><circle cx="78" cy="55" r="5" fill="%232A2F2A"/></svg>'
  return (
    <motion.button
      onClick={onClick}
      className="relative group"
      whileTap={{ scale: 0.9 }}
    >
      {/* Ripple effect on click */}
      <motion.div
        key={clickCount}
        className="absolute inset-0 rounded-full border-4 border-moss"
        initial={{ scale: 1, opacity: 0.6 }}
        animate={{ scale: 2, opacity: 0 }}
        transition={{ duration: 0.5 }}
      />

      {/* Main fish body (image) */}
      <motion.div
        className="w-32 h-32 relative cursor-pointer"
        animate={{ rotate: [0, -2, 2, -1, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <img
          src={primarySrc}
          alt="木鱼"
          className="w-full h-full object-contain drop-shadow-[0_6px_0_rgba(42,47,42,0.2)]"
          draggable={false}
          onError={(e) => {
            // Try Chinese name in the current base path, then inline SVG
            if (e.currentTarget.src.includes('wooden-fish.png')) {
              e.currentTarget.src = secondarySrc
            } else {
              e.currentTarget.src = fallbackFish
            }
          }}
        />

        {/* Glow effect */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(192,188,87,0.25) 0%, transparent 70%)',
          }}
          animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </motion.div>

      {/* Click indicator */}
      <motion.span
        className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs font-mono text-slate/50"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        TAP ×{3 - clickCount}
      </motion.span>
    </motion.button>
  )
}
