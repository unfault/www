"use client"

import { useEffect, useState, useRef } from "react"

const items = ["Formatting", "Style", "Syntax", "Types", "Behavior"]
const TARGET_INDEX = 4 // "Behavior"
const ITEM_ANGLE = 360 / items.length
const TARGET_ROTATION = TARGET_INDEX * ITEM_ANGLE

export default function BehaviorWheel() {
  const [rotation, setRotation] = useState(0)
  const [hasLanded, setHasLanded] = useState(false)
  const animationRef = useRef<number | null>(null)
  const isAnimatingRef = useRef(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const startSpin = () => {
    if (isAnimatingRef.current) return
    
    isAnimatingRef.current = true
    setHasLanded(false)

    const totalSpins = 3
    const finalRotation = totalSpins * 360 + TARGET_ROTATION
    const duration = 3000
    const startTime = performance.now()
    const startRotation = 0

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)

      // Ease out quart
      const eased = 1 - Math.pow(1 - progress, 4)

      const currentRotation = startRotation + (finalRotation - startRotation) * eased
      setRotation(currentRotation)

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      } else {
        setRotation(finalRotation % 360)
        isAnimatingRef.current = false
        setHasLanded(true)
      }
    }

    animationRef.current = requestAnimationFrame(animate)
  }

  const handleClick = () => {
    if (isAnimatingRef.current) return
    
    // Reset and spin again
    setRotation(0)
    setHasLanded(false)
    
    // Small delay to ensure state is reset
    setTimeout(() => {
      startSpin()
    }, 50)
  }

  // Auto-trigger animation on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      startSpin()
    }, 800)

    return () => {
      clearTimeout(timer)
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [])

  const getItemStyle = (index: number) => {
    const angle = index * ITEM_ANGLE - rotation
    const normalizedAngle = ((angle % 360) + 360) % 360
    const distanceFromCenter = Math.min(normalizedAngle, 360 - normalizedAngle)
    const isCenter = distanceFromCenter < ITEM_ANGLE / 2
    const isBehavior = items[index] === "Behavior"

    const radians = (angle * Math.PI) / 180
    const y = Math.sin(radians) * 120

    const opacity = isCenter ? 1 : Math.max(0.15, 1 - distanceFromCenter / 50)
    const scale = isCenter ? 1 : Math.max(0.85, 1 - distanceFromCenter / 200)

    return {
      transform: `translateY(${y}px) scale(${scale}) skewY(-8deg)`,
      opacity,
      zIndex: isCenter ? 10 : 1,
      color: isCenter && isBehavior && hasLanded ? "#006b61" : "#2a2a2a",
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[600px] h-[380px] mx-auto cursor-pointer"
      onClick={handleClick}
      style={{ background: 'transparent' }}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative flex items-center">
          {/* Prompt indicator */}
          <div className="text-4xl z-30 font-mono mr-4 flex items-center opacity-60" style={{ color: '#2a2a2a' }}>
            <span>&gt;_</span>
          </div>
          {/* Rotating items */}
          <div className="relative" style={{ width: "280px", height: "80px" }}>
            {items.map((item, index) => (
              <div
                key={item}
                className={`absolute whitespace-nowrap text-4xl md:text-5xl font-medium tracking-tight transition-colors duration-300 ${
                  item === "Behavior" ? "font-semibold" : ""
                }`}
                style={{
                  left: "50%",
                  transform: `translateX(-50%) ${getItemStyle(index).transform}`,
                  opacity: getItemStyle(index).opacity,
                  zIndex: getItemStyle(index).zIndex,
                  color: getItemStyle(index).color,
                }}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Unfault label - appears after landing */}
      <div
        className={`absolute left-4 bottom-4 text-[10px] tracking-wider z-30 transition-opacity duration-500 ${
          hasLanded ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="font-light uppercase" style={{ color: '#585858' }}>unfault</span>
      </div>

      {/* Click hint */}
      <div
        className={`absolute right-4 bottom-4 text-[10px] tracking-wider z-30 transition-opacity duration-500 ${
          hasLanded ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="font-light" style={{ color: 'rgba(88, 88, 88, 0.5)' }}>Click to replay</span>
      </div>
    </div>
  )
}
