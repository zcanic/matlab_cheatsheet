import { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'

interface Props {
  onGameOver: (score: number) => void
  onWin: () => void
  failCount: number
}

type Obstacle = {
  id: number
  x: number
  width: number
  height: number
  type: 'cactus' | 'error'
  text?: string
}

const GROUND_Y = 200
const DINO_WIDTH = 44
const DINO_HEIGHT = 48
const DINO_X = 60
const GRAVITY = 2200
const JUMP_VELOCITY = -750
const BASE_SPEED = 320
const WIN_SCORE = 200

const ERROR_TEXTS = ['NaN', 'ERR', ';;;', 'NULL', '∅', '404', 'SEGFAULT']

export default function DinoGame({ onGameOver, onWin, failCount }: Props) {
  const [score, setScore] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [gameOver, setGameOver] = useState(false)
  const [dinoY, setDinoY] = useState(0)
  const [obstacles, setObstacles] = useState<Obstacle[]>([])
  const [isDucking, setIsDucking] = useState(false)

  const canvasRef = useRef<HTMLDivElement>(null)
  const animationRef = useRef<number>()
  const velocityRef = useRef(0)
  const dinoYRef = useRef(0)
  const obstaclesRef = useRef<Obstacle[]>([])
  const scoreRef = useRef(0)
  const scoreAccumRef = useRef(0)
  const nextObstacleId = useRef(0)
  const spawnTimer = useRef(0)

  const jump = useCallback(() => {
    if (dinoYRef.current === 0 && !isDucking) {
      velocityRef.current = JUMP_VELOCITY
    }
  }, [isDucking])

  const restart = useCallback(() => {
    setScore(0)
    setGameOver(false)
    setIsPlaying(true)
    setDinoY(0)
    setObstacles([])
    dinoYRef.current = 0
    velocityRef.current = 0
    obstaclesRef.current = []
    scoreRef.current = 0
    scoreAccumRef.current = 0
    spawnTimer.current = 0
  }, [])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault()
        if (gameOver) {
          restart()
        } else {
          jump()
        }
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        setIsDucking(true)
      }
    },
    [gameOver, jump, restart]
  )

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      setIsDucking(false)
    }
  }, [])

  const handleTouch = useCallback(() => {
    if (gameOver) {
      restart()
    } else {
      jump()
    }
  }, [gameOver, jump, restart])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [handleKeyDown, handleKeyUp])

  useEffect(() => {
    dinoYRef.current = dinoY
  }, [dinoY])

  useEffect(() => {
    obstaclesRef.current = obstacles
  }, [obstacles])

  useEffect(() => {
    scoreRef.current = score
  }, [score])

  // Main game loop
  useEffect(() => {
    if (!isPlaying || gameOver) return

    let lastTs: number | null = null

    const loop = (ts: number) => {
      if (lastTs === null) {
        lastTs = ts
        animationRef.current = requestAnimationFrame(loop)
        return
      }

      const dt = Math.min((ts - lastTs) / 1000, 0.05)
      lastTs = ts

      const containerWidth = canvasRef.current?.clientWidth ?? 600
      const speed = BASE_SPEED + scoreRef.current * 0.8

      // Physics
      velocityRef.current += GRAVITY * dt
      let nextY = dinoYRef.current + velocityRef.current * dt
      if (nextY > 0) {
        nextY = 0
        velocityRef.current = 0
      }
      dinoYRef.current = nextY
      setDinoY(nextY)

      // Spawn obstacles
      spawnTimer.current += dt
      const spawnInterval = Math.max(0.8, 1.5 - scoreRef.current * 0.003)
      if (spawnTimer.current > spawnInterval) {
        spawnTimer.current = 0
        const isError = Math.random() > 0.5
        const newObs: Obstacle = {
          id: nextObstacleId.current++,
          x: containerWidth + 50,
          width: isError ? 50 : 24 + Math.random() * 20,
          height: isError ? 30 : 36 + Math.random() * 24,
          type: isError ? 'error' : 'cactus',
          text: isError ? ERROR_TEXTS[Math.floor(Math.random() * ERROR_TEXTS.length)] : undefined,
        }
        setObstacles((prev) => [...prev, newObs])
      }

      // Move obstacles
      setObstacles((prev) => {
        const moved = prev
          .map((obs) => ({ ...obs, x: obs.x - speed * dt }))
          .filter((obs) => obs.x + obs.width > -20)
        obstaclesRef.current = moved
        return moved
      })

      // Score: accumulate float, publish integer. 20 pts/sec → ~10s to win.
      scoreAccumRef.current += dt * 20
      const nextScore = Math.floor(scoreAccumRef.current)
      if (nextScore !== scoreRef.current) {
        scoreRef.current = nextScore
        setScore(nextScore)
      }

      // Collision detection
      const dinoTop = GROUND_Y - DINO_HEIGHT + dinoYRef.current
      const dinoBox = {
        x: DINO_X + 8,
        y: dinoTop + 6,
        width: DINO_WIDTH - 16,
        height: DINO_HEIGHT - 12,
      }

      for (const obs of obstaclesRef.current) {
        const obsBox = {
          x: obs.x + 4,
          y: GROUND_Y - obs.height,
          width: obs.width - 8,
          height: obs.height,
        }

        const hit =
          dinoBox.x < obsBox.x + obsBox.width &&
          dinoBox.x + dinoBox.width > obsBox.x &&
          dinoBox.y < obsBox.y + obsBox.height &&
          dinoBox.y + dinoBox.height > obsBox.y

        if (hit) {
          setGameOver(true)
          setIsPlaying(false)
          onGameOver(scoreRef.current)
          if (animationRef.current) cancelAnimationFrame(animationRef.current)
          return
        }
      }

      // Win condition
      if (scoreRef.current >= WIN_SCORE) {
        setIsPlaying(false)
        if (animationRef.current) cancelAnimationFrame(animationRef.current)
        onWin()
        return
      }

      animationRef.current = requestAnimationFrame(loop)
    }

    animationRef.current = requestAnimationFrame(loop)
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [isPlaying, gameOver, onGameOver, onWin])

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-2xl">
      {/* Score display */}
      <div className="flex items-center justify-between w-full px-4 font-mono text-sm">
        <span className="text-slate/60">SCORE: {score}</span>
        <span className="text-moss">GOAL: {WIN_SCORE}</span>
        <span className="text-rust/60">FAILS: {failCount}</span>
      </div>

      {/* Game area */}
      <div
        ref={canvasRef}
        onClick={handleTouch}
        className="relative w-full h-[220px] sm:h-[260px] bg-bone border-4 border-slate overflow-hidden cursor-pointer
                   shadow-[6px_6px_0px_0px_#446A46] touch-none"
      >
        {/* Ground line */}
        <div
          className="absolute left-0 right-0 h-1 bg-slate"
          style={{ top: GROUND_Y }}
        />

        {/* Ground pattern */}
        <div
          className="absolute left-0 right-0 h-8 opacity-30"
          style={{
            top: GROUND_Y + 4,
            background: 'repeating-linear-gradient(90deg, #446A46 0px, #446A46 2px, transparent 2px, transparent 20px)',
          }}
        />

        {/* Dino */}
        <motion.div
          className="absolute flex items-center justify-center font-mono font-bold text-xs"
          style={{
            left: DINO_X,
            top: GROUND_Y - DINO_HEIGHT + dinoY,
            width: DINO_WIDTH,
            height: isDucking ? DINO_HEIGHT * 0.6 : DINO_HEIGHT,
            background: '#446A46',
            border: '3px solid #2A2F2A',
          }}
        >
          <span className="text-bone">DINO</span>
        </motion.div>

        {/* Obstacles */}
        {obstacles.map((obs) => (
          <div
            key={obs.id}
            className="absolute flex items-center justify-center font-mono font-bold text-xs"
            style={{
              left: obs.x,
              top: GROUND_Y - obs.height,
              width: obs.width,
              height: obs.height,
              background: obs.type === 'error' ? '#C06057' : '#C0BC57',
              border: '3px solid #2A2F2A',
              color: '#2A2F2A',
            }}
          >
            {obs.text || '▲'}
          </div>
        ))}

        {/* Game over overlay */}
        {gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-bone/90"
          >
            <span className="text-2xl font-display font-bold text-rust">
              SEGMENTATION FAULT
            </span>
            <span className="text-sm font-mono text-slate/60">
              (core dumped at score {score})
            </span>
            <motion.button
              onClick={(e) => {
                e.stopPropagation()
                restart()
              }}
              className="px-6 py-2 bg-moss text-bone font-mono text-sm border-3 border-slate
                         shadow-[4px_4px_0px_0px_#2A2F2A] hover:shadow-[2px_2px_0px_0px_#2A2F2A]
                         hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              RETRY [SPACE]
            </motion.button>
          </motion.div>
        )}

        {/* Instructions overlay when starting */}
        {isPlaying && score < 20 && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ delay: 1.5, duration: 0.5 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <span className="text-sm font-mono text-slate/40 bg-bone/80 px-4 py-2">
              SPACE / ↑ / TAP to jump
            </span>
          </motion.div>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-slate/20 border-2 border-slate">
        <motion.div
          className="h-full bg-moss"
          style={{ width: `${Math.min(100, (score / WIN_SCORE) * 100)}%` }}
          transition={{ duration: 0.1 }}
        />
      </div>
    </div>
  )
}
