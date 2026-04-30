// Theme Panel Component
// filepath: src/renderer/src/components/ThemePanel.tsx
import { motion, AnimatePresence } from 'framer-motion'
import { useThemeStore } from '../stores/themeStore'

const accentColors = [
  '#00D4AA', // Teal
  '#FF2D6A', // Pink
  '#0A84FF', // Blue
  '#FF9500', // Orange
  '#FFD60A', // Yellow
  '#30D158', // Green
  '#BF5AF2', // Purple
  '#FF375F', // Red
]

const presetNames = ['Nothing OS', 'Cyberpunk', 'Minimal', 'iOS 18']

export function ThemePanel() {
  const { 
    currentPreset, 
    customAccent, 
    isPanelOpen, 
    presets, 
    setPreset, 
    setCustomAccent,
    closePanel 
  } = useThemeStore()
  
  return (
    <AnimatePresence>
      {isPanelOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePanel}
            className="absolute inset-0 z-40"
          />
          
          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute top-0 right-0 bottom-0 w-80 z-50"
            style={{
              background: 'rgba(20, 20, 25, 0.95)',
              backdropFilter: 'blur(30px)',
              borderLeft: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            {/* Header */}
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center justify-between">
                <h2 className="text-white text-xl font-semibold">Theme</h2>
                <button
                  onClick={closePanel}
                  className="text-white/50 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>
            </div>
            
            {/* Presets */}
            <div className="p-6">
              <h3 className="text-white/60 text-sm font-medium mb-4">PRESETS</h3>
              <div className="grid grid-cols-2 gap-3">
                {presetNames.map((name) => (
                  <motion.button
                    key={name}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setPreset(name)}
                    className={`p-4 rounded-2xl transition-all ${
                      currentPreset === name
                        ? 'ring-2 ring-white/50'
                        : 'hover:bg-white/5'
                    }`}
                    style={{
                      background: presets[name]?.bgColor === '#000000' 
                        ? 'rgba(255,255,255,0.1)' 
                        : 'rgba(255,255,255,0.05)',
                      border: currentPreset === name 
                        ? `2px solid ${presets[name]?.accentColor}` 
                        : '2px solid transparent'
                    }}
                  >
                    <div 
                      className="w-8 h-8 rounded-full mx-auto mb-2"
                      style={{ background: presets[name]?.accentColor }}
                    />
                    <span className="text-white text-sm">{name}</span>
                  </motion.button>
                ))}
              </div>
            </div>
            
            {/* Accent Colors */}
            <div className="p-6 border-t border-white/10">
              <h3 className="text-white/60 text-sm font-medium mb-4">ACCENT</h3>
              <div className="grid grid-cols-4 gap-3">
                {accentColors.map((color) => (
                  <motion.button
                    key={color}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setCustomAccent(color)}
                    className={`w-12 h-12 rounded-full transition-all ${
                      customAccent === color ? 'ring-2 ring-white' : ''
                    }`}
                    style={{ background: color }}
                  />
                ))}
              </div>
            </div>
            
            {/* Current Theme Info */}
            <div className="p-6 border-t border-white/10">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Preset</span>
                  <span className="text-white">{currentPreset}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Accent</span>
                  <span className="text-white font-mono">{customAccent}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Blur</span>
                  <span className="text-white">{presets[currentPreset]?.blurAmount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Radius</span>
                  <span className="text-white">{presets[currentPreset]?.iconBorderRadius}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}