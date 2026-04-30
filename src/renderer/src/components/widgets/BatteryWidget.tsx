// Battery Widget
// filepath: src/renderer/src/components/widgets/BatteryWidget.tsx
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useThemeStore } from '../../stores/themeStore'

interface WidgetProps {
  id: string
  onRemove?: () => void
}

export function BatteryWidget({ id, onRemove }: WidgetProps) {
  const [battery, setBattery] = useState(87)
  const [charging, setCharging] = useState(false)
  const accent = useThemeStore((s) => s.customAccent)
  
  // Mock battery fluctuation
  useEffect(() => {
    const interval = setInterval(() => {
      setBattery(prev => {
        if (prev >= 100) {
          setCharging(false)
          return 100
        }
        if (prev < 100 && !charging) {
          return prev + 1
        }
        return prev
      })
    }, 5000)
    return () => clearInterval(interval)
  }, [charging])
  
  const getBatteryColor = () => {
    if (battery > 50) return '#30D158'
    if (battery > 20) return '#FFD60A'
    return '#FF375F'
  }
  
  return (
    <motion.div
      drag
      dragMomentum={false}
      className="w-40 h-32 rounded-3xl overflow-hidden cursor-grab active:cursor-grabbing"
      style={{
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'var(--theme-blur, 20px)',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}
    >
      {/* Widget Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5">
        <span className="text-white/40 text-xs">🔋 Battery</span>
        <button onClick={onRemove} className="text-white/20 hover:text-white">✕</button>
      </div>
      
      {/* Battery Display */}
      <div className="flex flex-col items-center justify-center h-full py-4">
        <div className="flex items-center gap-3">
          {/* Battery Icon */}
          <div className="relative">
            <div className="w-16 h-8 rounded-lg border-2 border-white/30 flex items-center overflow-hidden">
              <motion.div
                className="h-full rounded-sm"
                style={{ 
                  width: `${battery}%`,
                  background: getBatteryColor()
                }}
                initial={{ width: 0 }}
                animate={{ width: `${battery}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            {/* Battery Tip */}
            <div className="absolute right-[-6px] top-1/2 -translate-y-1/2 w-1 h-3 bg-white/30 rounded-r" />
          </div>
          
          {/* Percentage */}
          <div className="text-3xl font-light text-white">
            {battery}%
          </div>
        </div>
        
        {/* Status */}
        <div className="flex items-center gap-2 mt-3 text-sm">
          {charging ? (
            <span className="text-green-400">⚡ Charging</span>
          ) : (
            <span className="text-white/50">On Battery</span>
          )}
        </div>
        
        <div 
          className="w-8 h-0.5 rounded-full mt-3"
          style={{ background: accent }}
        />
      </div>
    </motion.div>
  )
}