// System Stats Widget Component
// filepath: src/renderer/src/components/widgets/SystemStatsWidget.tsx
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface SystemStats {
  platform: string
  cpuPercent: number
  ram: {
    total: number
    free: number
    used: number
    usedPercent: number
  }
  uptime: number
  mocked?: boolean
}

// Helper to format bytes to GB
function formatBytes(bytes: number): string {
  const gb = bytes / (1024 * 1024 * 1024)
  return gb.toFixed(1)
}

// Helper to format uptime
function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${mins}m`
  return `${mins}m`
}

export function SystemStatsWidget() {
  const [stats, setStats] = useState<SystemStats | null>(null)
  const [loading, setLoading] = useState(true)

  // Fetch system stats
  useEffect(() => {
    async function loadStats() {
      try {
        const fetchedStats = await window.api.getSystemStats()
        setStats(fetchedStats)
      } catch (error) {
        console.error('Failed to load system stats:', error)
      } finally {
        setLoading(false)
      }
    }
    
    loadStats()
    
    // Refresh every 5 seconds
    const interval = setInterval(loadStats, 5000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-white/50 text-sm">Loading...</div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-white/50 text-sm">No data</div>
      </div>
    )
  }

  return (
    <div className="w-full h-full p-4 flex flex-col gap-4">
      {/* CPU Usage */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <span className="text-white/70 text-xs font-medium">CPU</span>
          <span className="text-white text-sm font-bold">{stats.cpuPercent}%</span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.cpuPercent}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"
          />
        </div>
      </div>

      {/* RAM Usage */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <span className="text-white/70 text-xs font-medium">RAM</span>
          <span className="text-white text-sm font-bold">
            {formatBytes(stats.ram.used)} / {formatBytes(stats.ram.total)} GB
          </span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.ram.usedPercent}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-purple-400 to-pink-500 rounded-full"
          />
        </div>
        <span className="text-white/50 text-xs text-right">{stats.ram.usedPercent}% used</span>
      </div>

      {/* Uptime */}
      <div className="mt-auto pt-2 border-t border-white/10">
        <div className="flex justify-between items-center">
          <span className="text-white/70 text-xs">Uptime</span>
          <span className="text-white/90 text-sm">{formatUptime(stats.uptime)}</span>
        </div>
      </div>

      {/* Platform indicator */}
      {stats.mocked && (
        <div className="absolute top-2 right-2">
          <span className="text-white/30 text-xs">Demo</span>
        </div>
      )}
    </div>
  )
}