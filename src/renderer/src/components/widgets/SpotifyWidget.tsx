// Spotify Widget
// filepath: src/renderer/src/components/widgets/SpotifyWidget.tsx
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useThemeStore } from '../../stores/themeStore'

interface WidgetProps {
  id: string
  onRemove?: () => void
}

const mockTracks = [
  { title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours' },
  { title: 'Save Your Tears', artist: 'The Weeknd', album: 'After Hours' },
  { title: 'Starboy', artist: 'The Weeknd', album: 'Starboy' },
]

export function SpotifyWidget({ id, onRemove }: WidgetProps) {
  const [currentTrack, setCurrentTrack] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const accent = useThemeStore((s) => s.customAccent)
  
  // Rotate tracks
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTrack(prev => (prev + 1) % mockTracks.length)
    }, 8000)
    return () => clearInterval(interval)
  }, [])
  
  const track = mockTracks[currentTrack]
  
  return (
    <motion.div
      drag
      dragMomentum={false}
      className="w-56 h-28 rounded-3xl overflow-hidden cursor-grab active:cursor-grabbing"
      style={{
        background: 'linear-gradient(135deg, rgba(30, 215, 96, 0.2) 0%, rgba(0, 0, 0, 0.8) 100%)',
        backdropFilter: 'var(--theme-blur, 20px)',
        border: '1px solid rgba(30, 215, 96, 0.3)'
      }}
    >
      {/* Widget Header */}
      <div className="flex items-center justify-between px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="text-green-400">🎵</span>
          <span className="text-white/40 text-xs">Spotify</span>
        </div>
        <button onClick={onRemove} className="text-white/20 hover:text-white">✕</button>
      </div>
      
      {/* Track Info */}
      <div className="flex items-center gap-4 px-4">
        {/* Album Art */}
        <div 
          className="w-14 h-14 rounded-lg flex items-center justify-center text-2xl"
          style={{ background: `linear-gradient(135deg, ${accent}40, ${accent}80)` }}
        >
          🎧
        </div>
        
        {/* Track Details */}
        <div className="flex-1 min-w-0">
          <motion.div
            key={currentTrack}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-white font-medium text-sm truncate"
          >
            {track.title}
          </motion.div>
          <div className="text-white/50 text-xs truncate">{track.artist}</div>
          <div className="text-white/30 text-xs truncate">{track.album}</div>
        </div>
        
        {/* Play/Pause */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center"
        >
          {isPlaying ? '⏸️' : '▶️'}
        </motion.button>
      </div>
      
      {/* Progress Bar */}
      <div className="px-4 mt-2">
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-green-500"
            animate={{ width: isPlaying ? '60%' : '0%' }}
            transition={{ duration: 8, ease: 'linear' }}
          />
        </div>
      </div>
    </motion.div>
  )
}