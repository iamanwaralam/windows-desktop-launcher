// App Icon Grid Component
// filepath: src/renderer/src/components/AppGrid.tsx
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

// Type for app from API
interface AppEntry {
  name: string
  path: string
  target?: string
  args?: string
  workingDirectory?: string
  iconLocation?: string
}

// Mock app data (fallback when API unavailable)
const mockApps = [
  { id: 1, name: 'Chrome', emoji: '🌐', gradient: 'from-blue-500 to-cyan-400', notification: true },
  { id: 2, name: 'Messages', emoji: '💬', gradient: 'from-green-500 to-emerald-400', notification: false },
  { id: 3, name: 'Camera', emoji: '📷', gradient: 'from-pink-500 to-rose-400', notification: false },
  { id: 4, name: 'Weather', emoji: '🌤️', gradient: 'from-sky-500 to-blue-400', notification: false },
  { id: 5, name: 'Clock', emoji: '⏰', gradient: 'from-purple-500 to-violet-400', notification: false },
  { id: 6, name: 'Settings', emoji: '⚙️', gradient: 'from-gray-500 to-slate-400', notification: false },
  { id: 7, name: 'Photos', emoji: '🖼️', gradient: 'from-pink-500 to-fuchsia-400', notification: true },
  { id: 8, name: 'Music', emoji: '🎵', gradient: 'from-red-500 to-orange-400', notification: false },
  { id: 9, name: 'Mail', emoji: '📧', gradient: 'from-blue-600 to-indigo-400', notification: true },
  { id: 10, name: 'Calendar', emoji: '📅', gradient: 'from-red-400 to-rose-500', notification: false },
  { id: 11, name: 'Notes', emoji: '📝', gradient: 'from-yellow-500 to-amber-400', notification: false },
  { id: 12, name: 'Maps', emoji: '🗺️', gradient: 'from-green-500 to-teal-400', notification: false },
  { id: 13, name: 'Files', emoji: '📁', gradient: 'from-blue-400 to-sky-500', notification: false },
  { id: 14, name: 'FaceTime', emoji: '📹', gradient: 'from-green-400 to-emerald-500', notification: false },
  { id: 15, name: 'App Store', emoji: '🛍️', gradient: 'from-blue-500 to-indigo-500', notification: false },
]

// Helper to get gradient for app
function getAppGradient(name: string): string {
  const gradients: Record<string, string> = {
    Chrome: 'from-blue-500 to-cyan-400',
    Messages: 'from-green-500 to-emerald-400',
    Camera: 'from-pink-500 to-rose-400',
    Weather: 'from-sky-500 to-blue-400',
    Clock: 'from-purple-500 to-violet-400',
    Settings: 'from-gray-500 to-slate-400',
    Photos: 'from-pink-500 to-fuchsia-400',
    Music: 'from-red-500 to-orange-400',
    Mail: 'from-blue-600 to-indigo-400',
    Calendar: 'from-red-400 to-rose-500',
    Notes: 'from-yellow-500 to-amber-400',
    Maps: 'from-green-500 to-teal-400',
    Files: 'from-blue-400 to-sky-500',
    FaceTime: 'from-green-400 to-emerald-500',
    'App Store': 'from-blue-500 to-indigo-500',
  }
  return gradients[name] || 'from-gray-500 to-slate-400'
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: { type: 'spring', stiffness: 300, damping: 20 }
  }
}

export function AppGrid() {
  const [apps, setApps] = useState<AppEntry[]>([])
  
  // Fetch apps on mount
  useEffect(() => {
    async function loadApps() {
      try {
        const fetchedApps = await window.api.getApps()
        if (fetchedApps && fetchedApps.length > 0) {
          setApps(fetchedApps.slice(0, 15)) // Limit to 15 for grid
        }
      } catch (error) {
        console.error('Failed to load apps:', error)
      }
    }
    loadApps()
  }, [])
  
  // Convert API apps to display format
  const displayApps = apps.length > 0 
    ? apps.map((app, index) => ({
        id: index,
        name: app.name,
        path: app.path,
        emoji: '📦',
        gradient: getAppGradient(app.name),
        notification: false
      }))
    : mockApps

  // Handle app click
  const handleAppClick = async (app: { name: string; path: string }) => {
    try {
      await window.api.launchApp(app.path)
    } catch (error) {
      console.error('Failed to launch app:', error)
    }
  }
  
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="absolute inset-0 flex items-center justify-center px-8"
    >
      <div className="grid grid-cols-5 gap-6 max-w-2xl">
        {displayApps.map((app) => (
          <motion.div
            key={app.id}
            variants={itemVariants}
            className="flex flex-col items-center gap-2"
          >
            {/* App Icon */}
            <motion.div
              whileTap={{ scale: 0.88 }}
              onClick={() => handleAppClick(app)}
              className="relative w-16 h-16 rounded-2xl cursor-pointer"
              style={{
                background: `linear-gradient(135deg, var(--tw-gradient-stops)))`
              }}
            >
              <div className={`w-full h-full rounded-2xl bg-gradient-to-br ${app.gradient} flex items-center justify-center shadow-lg`}>
                <span className="text-3xl">{app.emoji}</span>
              </div>
              
              {/* Notification Badge */}
              {app.notification && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: 'spring' }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center shadow-md"
                >
                  <div className="w-2 h-2 bg-white rounded-full" />
                </motion.div>
              )}
            </motion.div>
            
            {/* App Name */}
            <span className="text-white text-xs font-medium opacity-80 text-center">
              {app.name}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
            </motion.div>
            
            {/* App Name */}
            <span className="text-white text-xs font-medium opacity-80 text-center">
              {app.name}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}