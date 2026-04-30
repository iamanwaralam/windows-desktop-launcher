// Glassmorphism Dock Component
// filepath: src/renderer/src/components/Dock.tsx
import { motion } from 'framer-motion'

// Dock app data
const dockApps = [
  { id: 1, name: 'Finder', emoji: '📂', gradient: 'from-blue-500 to-sky-400' },
  { id: 2, name: 'Safari', emoji: '🧭', gradient: 'from-blue-400 to-cyan-400' },
  { id: 3, name: 'Messages', emoji: '💬', gradient: 'from-green-500 to-emerald-400' },
  { id: 4, name: 'Mail', emoji: '📧', gradient: 'from-blue-600 to-indigo-400' },
  { id: 5, name: 'Photos', emoji: '🖼️', gradient: 'from-pink-500 to-fuchsia-400' },
  { id: 6, name: 'Music', emoji: '🎵', gradient: 'from-red-500 to-orange-400' },
]

interface DockProps {
  onOpenDrawer?: () => void
}

export function Dock({ onOpenDrawer }: DockProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20"
    >
      {/* Drawer Handle - swipe up trigger */}
      <motion.div
        onClick={onOpenDrawer}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="mx-auto mb-3 w-16 h-1.5 bg-white/20 rounded-full cursor-pointer hover:bg-white/40 transition-colors"
      />
      
      {/* Glassmorphism Container */}
      <div 
        className="flex items-end gap-3 px-6 py-4 rounded-2xl"
        style={{
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
        }}
      >
        {dockApps.map((app, index) => (
          <motion.div
            key={app.id}
            className="flex flex-col items-center gap-1"
          >
            {/* Dock Icon */}
            <motion.div
              whileHover={{ 
                scale: 1.2, 
                y: -12,
                transition: { type: 'spring', stiffness: 400, damping: 15 }
              }}
              whileTap={{ scale: 0.9 }}
              className="w-14 h-14 rounded-xl cursor-pointer flex items-center justify-center"
            >
              <div className={`w-full h-full rounded-xl bg-gradient-to-br ${app.gradient} flex items-center justify-center shadow-lg`}>
                <span className="text-2xl">{app.emoji}</span>
              </div>
            </motion.div>
            
            {/* Dock Indicator */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.6 + index * 0.1 }}
              className="w-1.5 h-1.5 rounded-full bg-white/60"
            />
          </motion.div>
        ))}
        
        {/* Divider */}
        <div className="w-px h-14 bg-white/20 mx-2" />
        
        {/* Trash */}
        <motion.div
          whileHover={{ 
            scale: 1.2, 
            y: -12,
            transition: { type: 'spring', stiffness: 400, damping: 15 }
          }}
          whileTap={{ scale: 0.9 }}
          className="w-14 h-14 rounded-xl cursor-pointer flex items-center justify-center"
        >
          <div className="w-full h-full rounded-xl bg-gradient-to-br from-gray-500 to-slate-600 flex items-center justify-center shadow-lg">
            <span className="text-2xl">🗑️</span>
          </div>
        </motion.div>
        
        {/* Trash Indicator */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="w-1.5 h-1.5 rounded-full bg-white/30"
        />
      </div>
    </motion.div>
  )
}