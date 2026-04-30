// Main App Component
// filepath: src/renderer/src/App.tsx
import { useState, useCallback } from 'react'
import { motion, useMotionValue } from 'framer-motion'
import { AuroraBackground } from './components/AuroraBackground'
import { ClockWidget } from './components/ClockWidget'
import { AppGrid } from './components/AppGrid'
import { Dock } from './components/Dock'
import { AppDrawer } from './components/AppDrawer'
import { ThemePanel } from './components/ThemePanel'
import { WidgetGrid } from './components/WidgetGrid'
import { useThemeStore } from './stores/themeStore'

function App() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const toggleTheme = useThemeStore((s) => s.togglePanel)
  
  const openDrawer = useCallback(() => setIsDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), [])
  
  // Swipe detection from bottom
  const y = useMotionValue(0)
  const handleDragEnd = useCallback((_: unknown, info: { offset: { y: number }; velocity: { y: number } }) => {
    if (info.offset.y < -80 || info.velocity.y < -500) {
      openDrawer()
    }
  }, [openDrawer])
  
  return (
    <motion.div
      className="relative w-screen h-screen overflow-hidden"
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.3}
      onDragEnd={handleDragEnd}
      style={{ y }}
    >
      {/* Animated Aurora Background */}
      <AuroraBackground />
      
      {/* Clock + Date Widget (Top-Left) */}
      <ClockWidget />
      
      {/* Draggable Widgets */}
      <WidgetGrid />
      
      {/* 5-Column Icon Grid (Center) */}
      <AppGrid />
      
      {/* Theme Toggle Button (Top-Right) */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleTheme}
        className="absolute top-8 right-8 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white/70 hover:text-white z-30"
        style={{
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.15)'
        }}
      >
        🎨
      </motion.button>
      
      {/* Glassmorphism Floating Dock (Bottom) - with drawer trigger */}
      <Dock onOpenDrawer={openDrawer} />
      
      {/* App Drawer - slides up from bottom */}
      <AppDrawer isOpen={isDrawerOpen} onClose={closeDrawer} />
      
      {/* Theme Panel - slides in from right */}
      <ThemePanel />
    </motion.div>
  )
}

export default App