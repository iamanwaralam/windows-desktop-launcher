// App Drawer Component
// filepath: src/renderer/src/components/AppDrawer.tsx
import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'

// Type for app from API
interface AppEntry {
  name: string
  path: string
  target?: string
  args?: string
  workingDirectory?: string
  iconLocation?: string
}

// All 20 mock apps with categories (fallback when API unavailable)
const mockApps = [
  { id: 1, name: 'Chrome', emoji: '🌐', gradient: 'from-blue-500 to-cyan-400', category: 'Productivity' },
  { id: 2, name: 'Messages', emoji: '💬', gradient: 'from-green-500 to-emerald-400', category: 'Social' },
  { id: 3, name: 'Camera', emoji: '📷', gradient: 'from-pink-500 to-rose-400', category: 'Creative' },
  { id: 4, name: 'Weather', emoji: '🌤️', gradient: 'from-sky-500 to-blue-400', category: 'System' },
  { id: 5, name: 'Clock', emoji: '⏰', gradient: 'from-purple-500 to-violet-400', category: 'System' },
  { id: 6, name: 'Settings', emoji: '⚙️', gradient: 'from-gray-500 to-slate-400', category: 'System' },
  { id: 7, name: 'Photos', emoji: '🖼️', gradient: 'from-pink-500 to-fuchsia-400', category: 'Creative' },
  { id: 8, name: 'Music', emoji: '🎵', gradient: 'from-red-500 to-orange-400', category: 'Creative' },
  { id: 9, name: 'Mail', emoji: '📧', gradient: 'from-blue-600 to-indigo-400', category: 'Productivity' },
  { id: 10, name: 'Calendar', emoji: '📅', gradient: 'from-red-400 to-rose-500', category: 'Productivity' },
  { id: 11, name: 'Notes', emoji: '📝', gradient: 'from-yellow-500 to-amber-400', category: 'Productivity' },
  { id: 12, name: 'Maps', emoji: '🗺️', gradient: 'from-green-500 to-teal-400', category: 'Productivity' },
  { id: 13, name: 'Files', emoji: '📁', gradient: 'from-blue-400 to-sky-500', category: 'System' },
  { id: 14, name: 'FaceTime', emoji: '📹', gradient: 'from-green-400 to-emerald-500', category: 'Social' },
  { id: 15, name: 'App Store', emoji: '🛍️', gradient: 'from-blue-500 to-indigo-500', category: 'System' },
  { id: 16, name: 'Candy Crush', emoji: '🍬', gradient: 'from-pink-400 to-rose-500', category: 'Games' },
  { id: 17, name: 'Spotify', emoji: '🎧', gradient: 'from-green-600 to-emerald-600', category: 'Creative' },
  { id: 18, name: 'Slack', emoji: '💼', gradient: 'from-purple-600 to-violet-500', category: 'Productivity' },
  { id: 19, name: 'Discord', emoji: '🎮', gradient: 'from-indigo-500 to-blue-600', category: 'Social' },
  { id: 20, name: 'Calculator', emoji: '🔢', gradient: 'from-gray-400 to-slate-500', category: 'System' },
]

const categories = ['All', 'Productivity', 'Creative', 'Social', 'Games', 'System']

// Alphabet scroll bar
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

interface AppDrawerProps {
  isOpen: boolean
  onClose: () => void
}

// Helper to categorize apps
function categorizeApp(name: string): string {
  const productivity = ['Chrome', 'Mail', 'Calendar', 'Notes', 'Maps', 'Slack']
  const creative = ['Camera', 'Photos', 'Music', 'Spotify']
  const social = ['Messages', 'FaceTime', 'Discord']
  const games = ['Candy Crush']
  const system = ['Weather', 'Clock', 'Settings', 'Files', 'App Store', 'Calculator']
  
  if (productivity.includes(name)) return 'Productivity'
  if (creative.includes(name)) return 'Creative'
  if (social.includes(name)) return 'Social'
  if (games.includes(name)) return 'Games'
  if (system.includes(name)) return 'System'
  return 'Productivity'
}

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
    'Candy Crush': 'from-pink-400 to-rose-500',
    Spotify: 'from-green-600 to-emerald-600',
    Slack: 'from-purple-600 to-violet-500',
    Discord: 'from-indigo-500 to-blue-600',
    Calculator: 'from-gray-400 to-slate-500',
  }
  return gradients[name] || 'from-gray-500 to-slate-400'
}

export function AppDrawer({ isOpen, onClose }: AppDrawerProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [apps, setApps] = useState<AppEntry[]>([])
  const [loading, setLoading] = useState(true)
  
  // Motion values for drag
  const y = useMotionValue(0)
  const opacity = useTransform(y, [0, 100], [1, 0])
  
  // Fetch apps on mount
  useEffect(() => {
    async function loadApps() {
      try {
        const fetchedApps = await window.api.getApps()
        if (fetchedApps && fetchedApps.length > 0) {
          setApps(fetchedApps)
        } else {
          setApps([])
        }
      } catch (error) {
        console.error('Failed to load apps:', error)
        setApps([])
      } finally {
        setLoading(false)
      }
    }
    loadApps()
  }, [])
  
  // Convert API apps to display format
  const displayApps = useMemo(() => {
    if (apps.length > 0) {
      return apps.map((app, index) => ({
        id: index,
        name: app.name,
        path: app.path,
        emoji: '📦',
        gradient: getAppGradient(app.name),
        category: categorizeApp(app.name)
      }))
    }
    // Fallback to mock apps
    return mockApps.map((app, index) => ({ ...app, id: index }))
  }, [apps])
  
  // Filter apps based on search and category
  const filteredApps = useMemo(() => {
    let appsToFilter = displayApps
    
    // Category filter
    if (selectedCategory !== 'All') {
      appsToFilter = appsToFilter.filter(app => app.category === selectedCategory)
    }
    
    // Fuzzy search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      appsToFilter = appsToFilter.filter(app => 
        app.name.toLowerCase().includes(query) ||
        app.category.toLowerCase().includes(query)
      )
    }
    
    return appsToFilter
  }, [displayApps, searchQuery, selectedCategory])
  
  // Handle app click - launch app
  const handleAppClick = useCallback(async (app: { name: string; path: string }) => {
    try {
      await window.api.launchApp(app.path)
      onClose()
    } catch (error) {
      console.error('Failed to launch app:', error)
    }
  }, [onClose])
  
  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])
  
  // Alphabet scroll handler
  const handleAlphabetScroll = useCallback((letter: string) => {
    const element = document.getElementById(`app-${letter}`)
    element?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])
  
  // Drag end handler
  const handleDragEnd = useCallback((_: unknown, info: { offset: { y: number }; velocity: { y: number } }) => {
    if (info.offset.y > 100 || info.velocity.y > 500) {
      onClose()
    }
  }, [onClose])
  
  // Close on backdrop click
  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }, [onClose])
  
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          style={{ y }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0.2}
          onDragEnd={handleDragEnd}
          className="fixed inset-0 z-50"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleBackdropClick}
            className="absolute inset-0 bg-black/60"
          />
          
          {/* Drawer Content */}
          <motion.div
            style={{ opacity }}
            className="absolute bottom-0 left-0 right-0 h-[85vh] bg-gray-900/95 rounded-t-3xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 bg-white/30 rounded-full" />
            </div>
            
            {/* Search Bar */}
            <div className="px-4 pb-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search apps..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-3 pl-12 bg-white/10 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50">🔍</span>
              </div>
            </div>
            
            {/* Category Pills */}
            <div className="px-4 pb-4">
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {categories.map((category) => (
                  <motion.button
                    key={category}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === category
                        ? 'bg-white text-black'
                        : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    {category}
                  </motion.button>
                ))}
              </div>
            </div>
            
            {/* App Grid with Alphabet Sections */}
            <div className="flex-1 overflow-y-auto px-4 pb-24">
              <div className="relative">
                {/* Alphabet Scroll Bar */}
                <div className="absolute right-0 top-0 bottom-0 w-6 flex flex-col items-center justify-center">
                  {alphabet.map((letter) => (
                    <motion.button
                      key={letter}
                      whileTap={{ scale: 1.5 }}
                      onClick={() => handleAlphabetScroll(letter)}
                      className="text-xs text-white/40 hover:text-white/70 py-0.5"
                    >
                      {letter}
                    </motion.button>
                  ))}
                </div>
                
                {/* Apps Grid */}
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={{
                    visible: {
                      transition: {
                        staggerChildren: 0.03
                      }
                    }
                  }}
                  className="grid grid-cols-5 gap-4 pr-8"
                >
                  {filteredApps.map((app) => (
                    <motion.div
                      key={app.id}
                      id={`app-${app.name[0]}`}
                      variants={{
                        hidden: { opacity: 0, y: 20 },
                        visible: { opacity: 1, y: 0 }
                      }}
                      whileTap={{ scale: 0.88 }}
                      onClick={() => handleAppClick(app)}
                      className="flex flex-col items-center gap-1.5 py-2 cursor-pointer"
                    >
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${app.gradient} flex items-center justify-center shadow-lg`}>
                        <span className="text-2.5xl">{app.emoji}</span>
                      </div>
                      <span className="text-white text-xs font-medium opacity-80 text-center truncate w-full">
                        {app.name}
                      </span>
                    </motion.div>
                  ))}
                </motion.div>
                
                {/* Empty State */}
                {filteredApps.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-16">
                    <span className="text-4xl mb-4">🔍</span>
                    <p className="text-white/50">No apps found</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}