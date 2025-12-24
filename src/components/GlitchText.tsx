import { motion } from 'framer-motion'

interface Props {
  text: string
  className?: string
}

export default function GlitchText({ text, className }: Props) {
  return (
    <motion.div
      className={`relative ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Shadow layers for glitch effect */}
      <span
        className="absolute inset-0 text-rust/30"
        style={{ transform: 'translate(-2px, -1px)' }}
        aria-hidden
      >
        {text}
      </span>
      <span
        className="absolute inset-0 text-ochre/30"
        style={{ transform: 'translate(2px, 1px)' }}
        aria-hidden
      >
        {text}
      </span>
      {/* Main text */}
      <span className="relative">{text}</span>
    </motion.div>
  )
}
