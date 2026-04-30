// Clock + Date Widget Component
// filepath: src/renderer/src/components/ClockWidget.tsx
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export function ClockWidget() {
  const [time, setTime] = useState(new Date())
  
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  
  const hours = time.getHours()
  const minutes = time.getMinutes().toString().padStart(2, '0')
  const ampm = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 || 12
  
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  
  const dayName = days[time.getDay()]
  const monthName = months[time.getMonth()]
  const dateNum = time.getDate()
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="absolute top-16 left-8 z-10"
    >
      <div className="text-white">
        {/* Clock */}
        <div className="text-6xl font-light tracking-tight">
          {displayHours}:{minutes}
          <span className="text-2xl ml-2 opacity-70">{ampm}</span>
        </div>
        
        {/* Date */}
        <div className="text-lg font-medium opacity-80 mt-1">
          {dayName}, {monthName} {dateNum}
        </div>
      </div>
    </motion.div>
  )
}