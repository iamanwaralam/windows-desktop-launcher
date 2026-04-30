// Theme Store with Zustand
// filepath: src/renderer/src/stores/themeStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface ThemePreset {
  name: string
  bgColor: string
  accentColor: string
  blurAmount: string
  iconBorderRadius: string
  fontWeight: string
}

export interface ThemeState {
  currentPreset: string
  customAccent: string
  isPanelOpen: boolean
  presets: Record<string, ThemePreset>
  setPreset: (presetName: string) => void
  setCustomAccent: (color: string) => void
  togglePanel: () => void
  closePanel: () => void
}

const defaultPresets: Record<string, ThemePreset> = {
  'Nothing OS': {
    name: 'Nothing OS',
    bgColor: '#000000',
    accentColor: '#00D4AA',
    blurAmount: '20px',
    iconBorderRadius: '24px',
    fontWeight: '300'
  },
  'Cyberpunk': {
    name: 'Cyberpunk',
    bgColor: '#0A0A0F',
    accentColor: '#FF2D6A',
    blurAmount: '30px',
    iconBorderRadius: '8px',
    fontWeight: '400'
  },
  'Minimal': {
    name: 'Minimal',
    bgColor: '#FAFAFA',
    accentColor: '#1A1A1A',
    blurAmount: '15px',
    iconBorderRadius: '16px',
    fontWeight: '200'
  },
  'iOS 18': {
    name: 'iOS 18',
    bgColor: '#000000',
    accentColor: '#0A84FF',
    blurAmount: '25px',
    iconBorderRadius: '22px',
    fontWeight: '300'
  }
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      currentPreset: 'Nothing OS',
      customAccent: '#00D4AA',
      isPanelOpen: false,
      presets: defaultPresets,
      setPreset: (presetName) => {
        const preset = defaultPresets[presetName]
        if (preset) {
          set({ currentPreset: presetName, customAccent: preset.accentColor })
          applyTheme(presetName, preset.accentColor)
        }
      },
      setCustomAccent: (color) => {
        set({ customAccent: color })
        const state = useThemeStore.getState()
        const preset = state.presets[state.currentPreset]
        applyTheme(state.currentPreset, color, preset)
      },
      togglePanel: () => set((state) => ({ isPanelOpen: !state.isPanelOpen })),
      closePanel: () => set({ isPanelOpen: false })
    }),
    {
      name: 'theme-storage'
    }
  )
)

// Apply theme via CSS custom properties
function applyTheme(presetName: string, accent: string, preset?: ThemePreset) {
  const theme = preset || useThemeStore.getState().presets[presetName]
  if (!theme) return
  
  const root = document.documentElement
  root.style.setProperty('--theme-bg', theme.bgColor)
  root.style.setProperty('--theme-accent', accent)
  root.style.setProperty('--theme-blur', theme.blurAmount)
  root.style.setProperty('--theme-radius', theme.iconBorderRadius)
  root.style.setProperty('--theme-font', theme.fontWeight)
}

// Initialize theme on load
if (typeof window !== 'undefined') {
  const state = useThemeStore.getState()
  const preset = state.presets[state.currentPreset]
  applyTheme(state.currentPreset, state.customAccent, preset)
}