import { motion } from 'framer-motion'

interface Props {
  className?: string
}

export default function ToriiGate({ className }: Props) {
  return (
    <motion.svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Main pillars */}
      <motion.path
        d="M20 95 L20 35 M80 95 L80 35"
        stroke="#446A46"
        strokeWidth="6"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      />
      {/* Lower beam */}
      <motion.path
        d="M15 35 L85 35"
        stroke="#446A46"
        strokeWidth="4"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      />
      {/* Top beam with curve */}
      <motion.path
        d="M5 22 Q50 15 95 22"
        stroke="#C06057"
        strokeWidth="6"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 0.8 }}
      />
      {/* Middle beam */}
      <motion.path
        d="M25 55 L75 55"
        stroke="#446A46"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.4, delay: 1 }}
      />
      {/* Decorative elements */}
      <motion.circle
        cx="50"
        cy="45"
        r="4"
        fill="#C0BC57"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.2, type: 'spring' }}
      />
    </motion.svg>
  )
}
