// Digital Clock Widget
// filepath: src/renderer/src/components/widgets/DigitalClockWidget.tsx
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useThemeStore } from '../../stores/themeStore'

interface WidgetProps {
  id: string
  onRemove?: () => void
}

export function DigitalClockWidget({ id, onRemove }: WidgetProps) {
  const [time, setTime] = useState(new Date())
  const accent = useThemeStore((s) => s.customAccent)
  
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  
  const hours = time.getHours()
  const minutes = time.getMinutes().toString().padStart(2, '0')
  const seconds = time.getSeconds().toString().padStart(2, '0')
  const ampm = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 || 12
  
  return (
    <motion.div
      drag
      dragMomentum={false}
      className="w-48 h-32 rounded-3xl overflow-hidden cursor-grab active:cursor-grabbing"
      style={{
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'var(--theme-blur, 20px)',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}
    >
      {/* Widget Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5">
        <span className="text-white/40 text-xs">🕐 Clock</span>
        <button onClick={onRemove} className="text-white/20 hover:text-white">✕</button>
      </div>
      
      {/* Time Display */}
      <div className="flex flex-col items-center justify-center h-full py-4">
        <div className="text-5xl font-light text-white tracking-tight">
          {displayHours}:{minutes}
          <span className="text-xl ml-1 opacity-60">{ampm}</span>
        </div>
        <div className="text-lg text-white/50 font-mono mt-1">
          :{seconds}
        </div>
        <div 
          className="w-8 h-0.5 rounded-full mt-3"
          style={{ background: accent }}
        />
      </div>
    </motion.div>
  )
}