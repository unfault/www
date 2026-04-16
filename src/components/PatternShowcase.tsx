"use client"

import { useEffect, useState, useRef, useCallback } from "react"

interface CodeToken {
  text: string
  type: "keyword" | "function" | "string" | "comment" | "default" | "indent"
  error?: boolean
}

interface Pattern {
  name: string
  language: string
  lines: CodeToken[][]
  errorLine: number
  tooltip: {
    title: string
    description: string
    fix: string
  }
  dimension: {
    name: string
    color: string
  }
  prodImpact: {
    label: string
    color: string
  }
  attitude: {
    action: string
    color: string
  }
}

const patterns: Pattern[] = [
  {
    name: "Goroutine Leak",
    language: "Go",
    lines: [
      [
        { text: "func ", type: "keyword" },
        { text: "process", type: "function" },
        { text: "(ctx context.Context) {", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "go ", type: "keyword" },
        { text: "func", type: "keyword" },
        { text: "() {", type: "default" },
      ],
      [
        { text: "    ", type: "indent" },
        { text: "ch <- result", type: "default", error: true },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "}()", type: "default" },
      ],
      [{ text: "}", type: "default" }],
    ],
    errorLine: 2,
    tooltip: {
      title: "Goroutine Leak",
      description: "If the receiver goes away, this hangs forever.",
      fix: "Use select with ctx.Done()",
    },
    dimension: { name: "Stability", color: "#ef4444" },
    prodImpact: { label: "Your pod restarts. Again.", color: "#dc2626" },
    attitude: { action: "This goroutine will outlive the request. And the next one. And the next.", color: "#f97316" },
  },
  {
    name: "Unwrap Panic",
    language: "Rust",
    lines: [
      [
        { text: "fn ", type: "keyword" },
        { text: "get_user", type: "function" },
        { text: "(id: &str) -> User {", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "let ", type: "keyword" },
        { text: "user = db.", type: "default" },
        { text: "find", type: "function" },
        { text: "(id)", type: "default" },
      ],
      [
        { text: "    ", type: "indent" },
        { text: ".", type: "default" },
        { text: "unwrap", type: "function" },
        { text: "()", type: "default", error: true },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "user", type: "default" },
      ],
      [{ text: "}", type: "default" }],
    ],
    errorLine: 2,
    tooltip: {
      title: "Unwrap Panic",
      description: "If the ID is missing, the whole service crashes.",
      fix: "Use ? operator or match",
    },
    dimension: { name: "Reliability", color: "#8b5cf6" },
    prodImpact: { label: "The service panics. You get paged.", color: "#7c3aed" },
    attitude: { action: "One missing ID. One unwrap. One 3am page.", color: "#a855f7" },
  },
  {
    name: "Resource Leak",
    language: "Python",
    lines: [
      [
        { text: "def ", type: "keyword" },
        { text: "process", type: "function" },
        { text: "(path):", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "f = ", type: "default" },
        { text: "open", type: "function" },
        { text: "(path)", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "if ", type: "keyword" },
        { text: "not ", type: "keyword" },
        { text: "validate", type: "function" },
        { text: "(f):", type: "default" },
      ],
      [
        { text: "    ", type: "indent" },
        { text: "return", type: "keyword", error: true },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "f.", type: "default" },
        { text: "close", type: "function" },
        { text: "()", type: "default" },
      ],
    ],
    errorLine: 3,
    tooltip: {
      title: "Resource Leak",
      description: "File handle never closed on early return",
      fix: "Use with statement",
    },
    dimension: { name: "Stability", color: "#ef4444" },
    prodImpact: { label: "Connections pile up. DB stops responding.", color: "#dc2626" },
    attitude: { action: "Early return without cleanup. Classic.", color: "#f97316" },
  },
  {
    name: "Unawaited Promise",
    language: "TypeScript",
    lines: [
      [
        { text: "async ", type: "keyword" },
        { text: "function ", type: "keyword" },
        { text: "save", type: "function" },
        { text: "(data: User) {", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "db.", type: "default" },
        { text: "insert", type: "function" },
        { text: "(data)", type: "default", error: true },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "return ", type: "keyword" },
        { text: "{ ok: ", type: "default" },
        { text: "true", type: "keyword" },
        { text: " }", type: "default" },
      ],
      [{ text: "}", type: "default" }],
    ],
    errorLine: 1,
    tooltip: {
      title: "Unawaited Promise",
      description: "If the DB fails, you'll never know.",
      fix: "await db.insert()",
    },
    dimension: { name: "Reliability", color: "#8b5cf6" },
    prodImpact: { label: "Customer data vanishes. No error logged.", color: "#7c3aed" },
    attitude: { action: "Fire and forget. Except you forgot the fire.", color: "#06b6d4" },
  },
  {
    name: "Expensive Clone",
    language: "Rust",
    lines: [
      [
        { text: "fn ", type: "keyword" },
        { text: "process", type: "function" },
        { text: "(data: &LargeData) {", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "for ", type: "keyword" },
        { text: "_ ", type: "default" },
        { text: "in ", type: "keyword" },
        { text: "0..1000 {", type: "default" },
      ],
      [
        { text: "    ", type: "indent" },
        { text: "let ", type: "keyword" },
        { text: "copy = data.", type: "default" },
        { text: "clone", type: "function" },
        { text: "()", type: "default", error: true },
      ],
      [
        { text: "    ", type: "indent" },
        { text: "compute", type: "function" },
        { text: "(copy)", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "}", type: "default" },
      ],
      [{ text: "}", type: "default" }],
    ],
    errorLine: 2,
    tooltip: {
      title: "Hot Path Clone",
      description: "Copying this data 1000 times hurts performance.",
      fix: "Use references or Rc/Arc",
    },
    dimension: { name: "Performance", color: "#f59e0b" },
    prodImpact: { label: "Latency spikes. Users start refreshing.", color: "#d97706" },
    attitude: { action: "1000 iterations. 1000 clones. Your allocator is crying.", color: "#eab308" },
  },
  {
    name: "Silent Failure",
    language: "Python",
    lines: [
      [
        { text: "try", type: "keyword" },
        { text: ":", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "process_payment", type: "function" },
        { text: "()", type: "default" },
      ],
      [
        { text: "except", type: "keyword", error: true },
        { text: ":", type: "default", error: true },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "log.", type: "default" },
        { text: "error", type: "function" },
        { text: "(", type: "default" },
        { text: '"Failed"', type: "string" },
        { text: ")", type: "default" },
      ],
    ],
    errorLine: 2,
    tooltip: {
      title: "Silent Failure",
      description: "This catches everything, even things it shouldn't.",
      fix: "Catch specific exceptions",
    },
    dimension: { name: "Observability", color: "#06b6d4" },
    prodImpact: { label: "Something broke. Good luck figuring out what.", color: "#0891b2" },
    attitude: { action: "Bare except. The bugs go in, but they never come out.", color: "#14b8a6" },
  },
  {
    name: "Unhandled Promise",
    language: "TypeScript",
    lines: [
      [
        { text: "async ", type: "keyword" },
        { text: "function ", type: "keyword" },
        { text: "fetchUser", type: "function" },
        { text: "() {", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "fetch", type: "function" },
        { text: "(url)", type: "default" },
      ],
      [
        { text: "    ", type: "indent" },
        { text: ".", type: "default" },
        { text: "then", type: "function" },
        { text: "(r => r.json())", type: "default", error: true },
      ],
      [{ text: "}", type: "default" }],
    ],
    errorLine: 2,
    tooltip: {
      title: "Promise Without Catch",
      description: "A network error here brings down the process.",
      fix: "Add .catch() or try/catch",
    },
    dimension: { name: "Reliability", color: "#8b5cf6" },
    prodImpact: { label: "Network hiccup crashes the process.", color: "#7c3aed" },
    attitude: { action: "Network fails. Promise rejects. Process dies. Nobody knows why.", color: "#a855f7" },
  },
  {
    name: "HTTP Timeout",
    language: "Go",
    lines: [
      [
        { text: "resp, err := http.", type: "default" },
        { text: "Get", type: "function" },
        { text: "(url)", type: "default", error: true },
      ],
      [
        { text: "if ", type: "keyword" },
        { text: "err != ", type: "default" },
        { text: "nil", type: "keyword" },
        { text: " {", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "return ", type: "keyword" },
        { text: "err", type: "default" },
      ],
      [{ text: "}", type: "default" }],
    ],
    errorLine: 0,
    tooltip: {
      title: "Missing HTTP Timeout",
      description: "The default client waits forever.",
      fix: "Use client with timeout",
    },
    dimension: { name: "Availability", color: "#22c55e" },
    prodImpact: { label: "One slow service takes down everything.", color: "#16a34a" },
    attitude: { action: "One slow upstream. One missing timeout. Everyone waits forever.", color: "#10b981" },
  },
  {
    name: "N+1 Query",
    language: "Python",
    lines: [
      [
        { text: "def ", type: "keyword" },
        { text: "get_orders", type: "function" },
        { text: "(users):", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "for ", type: "keyword" },
        { text: "user ", type: "default" },
        { text: "in ", type: "keyword" },
        { text: "users:", type: "default" },
      ],
      [
        { text: "    ", type: "indent" },
        { text: "orders = Order.", type: "default" },
        { text: "filter", type: "function" },
        { text: "(user=user)", type: "default", error: true },
      ],
      [
        { text: "    ", type: "indent" },
        { text: "yield ", type: "keyword" },
        { text: "orders", type: "default" },
      ],
    ],
    errorLine: 2,
    tooltip: {
      title: "N+1 Query",
      description: "This runs a separate query for every single user.",
      fix: "Use prefetch_related()",
    },
    dimension: { name: "Performance", color: "#f59e0b" },
    prodImpact: { label: "100 users = 10,000 queries. DB melts.", color: "#d97706" },
    attitude: { action: "One query per row. The DB is not amused.", color: "#eab308" },
  },
  {
    name: "Concurrent Map",
    language: "Go",
    lines: [
      [
        { text: "var ", type: "keyword" },
        { text: "cache = ", type: "default" },
        { text: "make", type: "function" },
        { text: "(", type: "default" },
        { text: "map", type: "keyword" },
        { text: "[string]Data)", type: "default" },
      ],
      [{ text: "", type: "default" }],
      [
        { text: "func ", type: "keyword" },
        { text: "Get", type: "function" },
        { text: "(k string) Data {", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "return ", type: "keyword" },
        { text: "cache[k]", type: "default", error: true },
      ],
      [{ text: "}", type: "default" }],
    ],
    errorLine: 3,
    tooltip: {
      title: "Concurrent Map Access",
      description: "Writing to this map from multiple threads will panic.",
      fix: "Use sync.Map or mutex",
    },
    dimension: { name: "Stability", color: "#ef4444" },
    prodImpact: { label: "Works fine locally. Crashes under load.", color: "#dc2626" },
    attitude: { action: "Works in dev. Panics under load. Every time.", color: "#f97316" },
  },
]

const syntaxColors: Record<string, string> = {
  keyword: "#60a5fa",
  function: "#fde047",
  string: "#fdba74",
  comment: "#22c55e",
  default: "#d1d5db",
  indent: "transparent",
}

export default function PatternShowcase() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [showTooltip, setShowTooltip] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  const [wheelOffset, setWheelOffset] = useState(0)
  const [cardsKey, setCardsKey] = useState(0)
  const [cardsVisible, setCardsVisible] = useState(true)
  const animationRef = useRef<number | null>(null)

  const cycleDuration = 4000
  const itemHeight = 64

  const animateToIndex = useCallback(
    (targetIndex: number) => {
      if (isAnimating) return

      setIsAnimating(true)
      setShowTooltip(false)
      setCardsVisible(false)

      const startOffset = wheelOffset
      const targetOffset = targetIndex * itemHeight
      const duration = 600
      const startTime = performance.now()

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime
        const progress = Math.min(elapsed / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)

        const currentOffset = startOffset + (targetOffset - startOffset) * eased
        setWheelOffset(currentOffset)

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate)
        } else {
          setWheelOffset(targetOffset)
          setIsAnimating(false)
          setActiveIndex(targetIndex)
          setCardsKey((k) => k + 1)
          setCardsVisible(true)
          setTimeout(() => setShowTooltip(true), 400)
        }
      }

      animationRef.current = requestAnimationFrame(animate)
    },
    [isAnimating, wheelOffset],
  )

  useEffect(() => {
    if (isPaused || isAnimating) return

    const tooltipTimer = setTimeout(() => setShowTooltip(true), 800)

    const cycleTimer = setInterval(() => {
      const nextIndex = (activeIndex + 1) % patterns.length
      animateToIndex(nextIndex)
    }, cycleDuration)

    return () => {
      clearInterval(cycleTimer)
      clearTimeout(tooltipTimer)
    }
  }, [isPaused, activeIndex, isAnimating, animateToIndex])

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [])

  const pattern = patterns[activeIndex]

  const handlePatternClick = (index: number) => {
    if (index === activeIndex || isAnimating) return
    animateToIndex(index)
  }

  const getItemStyle = (index: number) => {
    const centerOffset = 140
    const y = centerOffset + index * itemHeight - wheelOffset - itemHeight / 2
    const distanceFromCenter = Math.abs(y - centerOffset)
    const maxDistance = itemHeight * 3

    const isActive = distanceFromCenter < itemHeight / 2
    const isAdjacent = distanceFromCenter < itemHeight * 1.5 && !isActive
    const opacity = isActive ? 1 : isAdjacent ? 0.5 : Math.max(0.15, 1 - distanceFromCenter / maxDistance)
    const scale = Math.max(0.85, 1 - distanceFromCenter / (maxDistance * 3))

    return {
      top: `${y}px`,
      opacity,
      transform: `scale(${scale})`,
      zIndex: isActive ? 10 : 1,
    }
  }

  // Select a few representative patterns for mobile swipe
  const mobilePatterns = [patterns[0], patterns[7], patterns[3]] // Goroutine Leak, HTTP Timeout, Unawaited Promise

  return (
    <div className="w-full">
      {/* Mobile View - Simplified static carousel */}
      <div className="lg:hidden">
        <div className="space-y-6">
          {/* Mobile pattern selector - horizontal scrollable pills */}
          <div className="flex overflow-x-auto gap-2 pb-2 -mx-2 px-2 scrollbar-hide">
            {mobilePatterns.map((p, idx) => (
              <button
                key={p.name}
                onClick={() => setActiveIndex(patterns.indexOf(p))}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  patterns.indexOf(p) === activeIndex
                    ? 'bg-teal text-white'
                    : 'bg-white border border-ink/10 text-ink'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
          
          {/* Mobile code editor */}
          <div className="rounded-xl shadow-xl overflow-hidden" style={{ backgroundColor: "#171717" }}>
            {/* Title bar */}
            <div
              className="flex items-center px-3 py-2 border-b"
              style={{ backgroundColor: "#262626", borderColor: "#404040" }}
            >
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#ef4444" }} />
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#eab308" }} />
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#22c55e" }} />
              </div>
              <span className="ml-3 text-xs font-mono" style={{ color: "#737373" }}>
                {pattern.language.toLowerCase()}.example
              </span>
              <span
                className="ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded"
                style={{ backgroundColor: "#404040", color: "#a3a3a3" }}
              >
                {pattern.language}
              </span>
            </div>

            {/* Code area - simplified for mobile */}
            <div className="p-4 font-mono text-xs overflow-x-auto">
              {pattern.lines.map((line, lineIndex) => (
                <div key={lineIndex} className="flex leading-6">
                  <span className="w-6 select-none text-right pr-2 flex-shrink-0" style={{ color: "#525252" }}>
                    {lineIndex + 1}
                  </span>
                  <div className="relative whitespace-nowrap">
                    {line.map((token, tokenIndex) => (
                      <span
                        key={tokenIndex}
                        className={token.error ? "relative" : ""}
                        style={{ color: syntaxColors[token.type] }}
                      >
                        {token.text}
                        {token.error && (
                          <span
                            className="absolute bottom-0 left-0 right-0 h-[2px]"
                            style={{
                              backgroundImage:
                                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='6' height='3' viewBox='0 0 6 3'%3E%3Cpath d='M0 3 L1.5 0 L3 3 L4.5 0 L6 3' stroke='%23f14c4c' fill='none'/%3E%3C/svg%3E\")",
                              backgroundRepeat: "repeat-x",
                              backgroundPosition: "bottom",
                            }}
                          />
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile tooltip - always visible below code */}
          <div
            className="rounded-lg p-4 border"
            style={{ backgroundColor: "#262626", borderColor: "#404040" }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#ef4444" }} />
              <span className="font-semibold text-sm" style={{ color: "#ffffff" }}>
                {pattern.tooltip.title}
              </span>
            </div>
            <p className="text-sm mb-3" style={{ color: "#a3a3a3" }}>
              {pattern.tooltip.description}
            </p>
            <div className="flex items-center gap-2 text-sm" style={{ color: "#2dd4bf" }}>
              <span>→</span>
              <span className="font-medium">{pattern.tooltip.fix}</span>
            </div>
          </div>

          {/* Mobile impact summary - single card */}
          <div
            className="rounded-xl p-4"
            style={{
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(249, 115, 22, 0.05) 100%)'
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'rgba(239, 68, 68, 0.2)' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                  <line x1="12" y1="9" x2="12" y2="13"/>
                  <line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider font-medium mb-1" style={{ color: '#ef4444' }}>
                  {pattern.dimension.name} · In Production
                </p>
                <p className="text-sm font-medium" style={{ color: '#f87171' }}>
                  {pattern.prodImpact.label}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop View - Full animated version */}
      <div
        className="hidden lg:block"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="grid grid-cols-[340px_1fr] gap-12 items-start">
          {/* Left: Pattern Wheel */}
          <div className="relative h-[520px] overflow-hidden flex items-center">
            {/* Gradient overlays */}
            <div
              className="absolute inset-x-0 top-0 h-24 z-20 pointer-events-none"
              style={{ background: 'linear-gradient(to bottom, rgb(250 250 250), rgb(250 250 250 / 0.8), transparent)' }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-24 z-20 pointer-events-none"
              style={{ background: 'linear-gradient(to top, rgb(250 250 250), rgb(250 250 250 / 0.8), transparent)' }}
            />

            <div className="absolute inset-0">
              {/* Command prompt */}
              <div
                className="absolute text-3xl z-30 font-mono"
                style={{ color: '#2a2a2a', top: '108px', left: '0' }}
              >
                <span>&gt;_</span>
              </div>

              {/* Pattern names wheel */}
              <div className="relative h-[520px] w-[300px]" style={{ marginLeft: '48px' }}>
                  {patterns.map((p, index) => {
                    const style = getItemStyle(index)
                    const isActive = index === activeIndex
                    return (
                      <button
                        key={p.name}
                        onClick={() => handlePatternClick(index)}
                        className="absolute left-0 whitespace-nowrap text-3xl font-medium tracking-tight transition-colors duration-300 cursor-pointer"
                        style={{
                          top: style.top,
                          opacity: isActive ? 1 : style.opacity,
                          transform: style.transform,
                          zIndex: style.zIndex,
                          color: isActive ? "#006b61" : "#2a2a2a",
                        }}
                      >
                        {p.name}
                      </button>
                    )
                  })}
              </div>
            </div>
          </div>

          {/* Right: Code Example */}
          <div className="relative">
            <div className="rounded-2xl shadow-2xl overflow-hidden" style={{ backgroundColor: "#171717" }}>
              {/* Title bar */}
              <div
                className="flex items-center px-4 py-3 border-b"
                style={{ backgroundColor: "#262626", borderColor: "#404040" }}
              >
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#ef4444" }} />
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#eab308" }} />
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#22c55e" }} />
                </div>
                <span className="ml-4 text-sm font-mono" style={{ color: "#737373" }}>
                  {pattern.language.toLowerCase()}.example
                </span>
                <span
                  className="ml-auto text-[10px] font-mono px-2 py-0.5 rounded"
                  style={{ backgroundColor: "#404040", color: "#a3a3a3" }}
                >
                  {pattern.language}
                </span>
              </div>

              {/* Code area */}
              <div className="relative p-6 font-mono text-base min-h-[220px] whitespace-pre overflow-x-auto">
                {pattern.lines.map((line, lineIndex) => (
                  <div key={lineIndex} className="flex leading-7">
                    <span className="w-8 select-none text-right pr-4 flex-shrink-0" style={{ color: "#525252" }}>
                      {lineIndex + 1}
                    </span>
                    <div className="relative">
                      {line.map((token, tokenIndex) => (
                        <span
                          key={tokenIndex}
                          className={token.error ? "relative" : ""}
                          style={{ color: syntaxColors[token.type] }}
                        >
                          {token.text}
                          {token.error && (
                            <span
                              className="absolute bottom-0 left-0 right-0 h-[3px]"
                              style={{
                                backgroundImage:
                                  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='6' height='3' viewBox='0 0 6 3'%3E%3Cpath d='M0 3 L1.5 0 L3 3 L4.5 0 L6 3' stroke='%23f14c4c' fill='none'/%3E%3C/svg%3E\")",
                                backgroundRepeat: "repeat-x",
                                backgroundPosition: "bottom",
                              }}
                            />
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Tooltip - positioned on the right side */}
              <div
                className={`absolute transition-all duration-300 ${
                  showTooltip ? "opacity-100 scale-100 translate-x-0" : "opacity-0 scale-95 translate-x-2"
                }`}
                style={{
                  top: "80px",
                  right: "24px",
                  width: "260px",
                }}
              >
                <div
                  className="rounded-lg shadow-xl p-3 border"
                  style={{ backgroundColor: "#262626", borderColor: "#404040" }}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#ef4444" }} />
                    <span className="font-semibold text-sm" style={{ color: "#ffffff" }}>
                      {pattern.tooltip.title}
                    </span>
                  </div>
                  <p className="text-xs mb-2" style={{ color: "#a3a3a3" }}>
                    {pattern.tooltip.description}
                  </p>
                  <div className="flex items-center gap-2 text-xs" style={{ color: "#2dd4bf" }}>
                    <span>→</span>
                    <span className="font-medium">{pattern.tooltip.fix}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Three info cards below the editor */}
            <div
              key={cardsKey}
              className={`mt-5 grid grid-cols-3 gap-4 transition-all duration-500 ease-out ${
                cardsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
            >
              {/* Dimension card - Purple */}
              <div
                className="rounded-2xl p-5"
                style={{
                  background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(139, 92, 246, 0.05) 100%)'
                }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(139, 92, 246, 0.2)' }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                      <path d="M2 17l10 5 10-5"/>
                      <path d="M2 12l10 5 10-5"/>
                    </svg>
                  </div>
                  <p className="text-[11px] uppercase tracking-widest font-light" style={{ color: '#8b5cf6' }}>
                    Dimension
                  </p>
                </div>
                <p className="font-normal text-lg ml-1" style={{ color: '#a78bfa' }}>
                  {pattern.dimension.name}
                </p>
              </div>

              {/* Production Impact card - Red/Orange */}
              <div
                className="rounded-2xl p-5"
                style={{
                  background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(249, 115, 22, 0.05) 100%)'
                }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(239, 68, 68, 0.2)' }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                      <line x1="12" y1="9" x2="12" y2="13"/>
                      <line x1="12" y1="17" x2="12.01" y2="17"/>
                    </svg>
                  </div>
                  <p className="text-[11px] uppercase tracking-widest font-light" style={{ color: '#ef4444' }}>
                    In Production
                  </p>
                </div>
                <p className="font-normal text-lg ml-1" style={{ color: '#f87171' }}>
                  {pattern.prodImpact.label}
                </p>
              </div>

              {/* Unfault's Take card - Teal */}
              <div
                className="rounded-2xl p-5"
                style={{
                  background: 'linear-gradient(135deg, rgba(0, 107, 97, 0.15) 0%, rgba(20, 184, 166, 0.05) 100%)'
                }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: 'rgba(0, 107, 97, 0.2)' }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#006b61" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/>
                      <path d="M12 16v-4"/>
                      <path d="M12 8h.01"/>
                    </svg>
                  </div>
                  <p className="text-[11px] uppercase tracking-widest font-light" style={{ color: '#006b61' }}>
                    Unfault's Take
                  </p>
                </div>
                <p className="font-normal text-sm ml-1 leading-snug" style={{ color: '#14b8a6' }}>
                  {pattern.attitude.action}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
