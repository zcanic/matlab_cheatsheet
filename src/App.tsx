import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ToriiGate from './components/ToriiGate'
import DinoGame from './components/DinoGame'
import WoodenFish from './components/WoodenFish'
import GlitchText from './components/GlitchText'

type Phase = 'landing' | 'game' | 'salvation'

export default function App() {
  const [phase, setPhase] = useState<Phase>('landing')
  const [clicks, setClicks] = useState(0)
  const [score, setScore] = useState(0)
  const [fails, setFails] = useState(0)
  const [showSecret, setShowSecret] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Wooden fish click sound (Web Audio API)
  const playClick = useCallback(() => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(180, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.15)
    gain.gain.setValueAtTime(0.4, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2)
    osc.start()
    osc.stop(ctx.currentTime + 0.2)
  }, [])

  const handleFishClick = () => {
    playClick()
    setClicks((c) => c + 1)
    if (clicks >= 2) {
      setPhase('game')
    }
  }

  const handleGameOver = (finalScore: number) => {
    setScore(finalScore)
    setFails((f) => f + 1)
    if (finalScore >= 200) {
      setPhase('salvation')
    }
  }

  const handleWin = () => {
    setPhase('salvation')
  }

  const handleSecretClick = () => {
    console.log(
      '%c🔧 DENPA HINT: Remove the "disabled" attribute from this button using F12 > Elements',
      'color: #C06057; font-size: 14px; font-weight: bold;'
    )
  }

  const handleSecretEnable = () => {
    window.open('./matlab_cheatdict.pdf', '_blank')
  }

  return (
    <div className="min-h-screen bg-bone relative scanlines">
      {/* Floating background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 bg-moss/20"
            style={{
              left: `${8 + i * 8}%`,
              height: `${40 + Math.random() * 60}%`,
              top: `${Math.random() * 30}%`,
            }}
            animate={{
              opacity: [0.1, 0.3, 0.1],
              scaleY: [1, 1.1, 1],
            }}
            transition={{
              duration: 3 + i * 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {phase === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -50 }}
            className="min-h-screen flex flex-col items-center justify-center p-6 relative"
          >
            <motion.div
              initial={{ scale: 0.8, rotate: -5 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 12 }}
            >
              <ToriiGate className="w-32 h-32 mb-8" />
            </motion.div>

            <GlitchText
              text="MATLAB KARMA"
              className="text-4xl md:text-6xl font-display font-bold text-slate mb-2"
            />
            <GlitchText
              text="ACCUMULATOR"
              className="text-2xl md:text-4xl font-display text-moss mb-8"
            />

            <motion.p
              className="text-sm text-slate/60 mb-8 font-mono"
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              [ CLICK THE FISH TO SKIP MATLAB SUFFERING ]
            </motion.p>

            <WoodenFish onClick={handleFishClick} clickCount={clicks} />

            <motion.div
              className="mt-12 text-xs text-slate/40 font-mono"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              karma.accumulated = {clicks}
            </motion.div>
          </motion.div>
        )}

        {phase === 'game' && (
          <motion.div
            key="game"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex flex-col items-center justify-center p-6"
          >
            <DinoGame
              onGameOver={handleGameOver}
              onWin={handleWin}
              failCount={fails}
            />

            {fails >= 3 && (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setPhase('salvation')}
                className="mt-6 px-6 py-3 bg-rust text-bone font-mono text-sm border-4 border-slate
                           hover:bg-ochre hover:text-slate transition-all duration-200
                           shadow-[4px_4px_0px_0px_#2A2F2A] hover:shadow-[2px_2px_0px_0px_#2A2F2A]
                           hover:translate-x-[2px] hover:translate-y-[2px]"
              >
                ✧ GOD IS MERCIFUL ✧
              </motion.button>
            )}

            {/* Secret button - disabled by default */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
              className="mt-8 flex flex-col items-center gap-2"
            >
              <button
                disabled
                onClick={handleSecretEnable}
                onMouseEnter={handleSecretClick}
                className="px-4 py-2 bg-slate/10 text-slate/30 font-mono text-xs border-2 border-slate/20
                           cursor-not-allowed opacity-50"
                data-secret="remove disabled to unlock"
              >
                DOWNLOAD... IF U CAN
              </button>
              <span className="text-[10px] text-slate/30 font-mono">
                (inspect element might help...)
              </span>
            </motion.div>
          </motion.div>
        )}

        {phase === 'salvation' && (
          <motion.div
            key="salvation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen flex flex-col items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0, rotate: 180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 10, delay: 0.2 }}
            >
              <ToriiGate className="w-24 h-24 mb-6" />
            </motion.div>

            <motion.h2
              className="text-3xl md:text-5xl font-display font-bold text-moss mb-4"
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              ✧ SALVATION AWAITS ✧
            </motion.h2>

            <motion.p
              className="text-sm text-slate/60 mb-8 font-mono text-center max-w-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Your karma has been accumulated. The MATLAB gods grant you passage.
            </motion.p>

            <motion.a
              href="./matlab_cheatdict.pdf"
              download
              className="px-8 py-4 bg-moss text-bone font-display font-bold text-lg
                         border-4 border-slate shadow-[6px_6px_0px_0px_#2A2F2A]
                         hover:shadow-[3px_3px_0px_0px_#2A2F2A] hover:translate-x-[3px] hover:translate-y-[3px]
                         transition-all duration-150 glitch"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              ⬇ ACQUIRE CHEATSHEET.PDF
            </motion.a>

            <motion.div
              className="mt-12 p-4 bg-slate/5 border-2 border-dashed border-slate/20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <p className="text-xs text-slate/50 font-mono text-center">
                FINAL SCORE: {score} | ATTEMPTS: {fails} | KARMA: ∞
              </p>
            </motion.div>

            <motion.button
              onClick={() => {
                setPhase('landing')
                setClicks(0)
                setScore(0)
                setFails(0)
              }}
              className="mt-8 text-sm text-slate/40 font-mono underline hover:text-moss transition-colors"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
            >
              ↺ return to purgatory
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
