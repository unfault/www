"use client"

import { useEffect, useState, useRef } from "react"

const codeExamples = [
  {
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
        { text: "result := ", type: "default" },
        { text: "calculate", type: "function" },
        { text: "()", type: "default" },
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
    errorLine: 3,
    tooltip: {
      title: "Goroutine Leak",
      description: "Channel send blocks if no receiver",
      fix: "Use select with ctx.Done()",
    },
  },
  {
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
  },
  {
    language: "TS",
    lines: [
      [
        { text: "async ", type: "keyword" },
        { text: "function ", type: "keyword" },
        { text: "save", type: "function" },
        { text: "(data) {", type: "default" },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "db.", type: "default" },
        { text: "insert", type: "function" },
        { text: "(data);", type: "default", error: true },
      ],
      [
        { text: "  ", type: "indent" },
        { text: "return ", type: "keyword" },
        { text: "{ ok: ", type: "default" },
        { text: "true", type: "keyword" },
        { text: " };", type: "default" },
      ],
      [{ text: "}", type: "default" }],
    ],
    errorLine: 1,
    tooltip: {
      title: "Unawaited Promise",
      description: "Errors silently ignored, may not complete",
      fix: "await db.insert()",
    },
  },
]

const syntaxColors: Record<string, string> = {
  keyword: "#60a5fa", // blue-400
  function: "#fde047", // yellow-300
  string: "#fdba74", // orange-300
  comment: "#22c55e", // green-500
  default: "#d1d5db", // gray-300
  indent: "transparent",
}

export default function CodeEditorDemo() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [showTooltip, setShowTooltip] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const cycleDuration = 5000

  useEffect(() => {
    if (isPaused) return

    const tooltipTimer = setTimeout(() => setShowTooltip(true), 1000)

    const cycleTimer = setInterval(() => {
      setShowTooltip(false)
      setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % codeExamples.length)
        setTimeout(() => setShowTooltip(true), 1000)
      }, 300)
    }, cycleDuration)

    return () => {
      clearInterval(cycleTimer)
      clearTimeout(tooltipTimer)
    }
  }, [isPaused, activeIndex])

  const example = codeExamples[activeIndex]

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="w-full max-w-[700px] mx-auto rounded-2xl shadow-2xl overflow-hidden" style={{ backgroundColor: '#171717' }}>
        {/* Title bar */}
        <div className="flex items-center px-4 py-3 border-b" style={{ backgroundColor: '#262626', borderColor: '#404040' }}>
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#ef4444' }} />
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#eab308' }} />
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#22c55e' }} />
          </div>

          {/* Tabs */}
          <div className="flex ml-4">
            {codeExamples.map((ex, i) => (
              <button
                key={ex.language}
                onClick={() => {
                  setShowTooltip(false)
                  setActiveIndex(i)
                  setTimeout(() => setShowTooltip(true), 1000)
                }}
                className="px-4 py-1 text-sm font-medium transition-all"
                style={{
                  backgroundColor: i === activeIndex ? '#171717' : 'transparent',
                  color: i === activeIndex ? '#ffffff' : '#737373',
                  borderTop: i === activeIndex ? '2px solid #2dd4bf' : '2px solid transparent',
                }}
              >
                {ex.language}
              </button>
            ))}
          </div>
        </div>

        {/* Code area */}
        <div className="relative p-6 font-mono text-base md:text-lg min-h-[280px] whitespace-pre">
          {example.lines.map((line, lineIndex) => (
            <div key={lineIndex} className="flex leading-9">
              <span className="w-8 select-none text-right pr-4" style={{ color: '#525252' }}>{lineIndex + 1}</span>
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

        {/* Tooltip */}
        <div
          className={`absolute transition-all duration-300 ${
            showTooltip ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-2"
          }`}
          style={{
            top: `${(example.errorLine + 1) * 36 + 60}px`,
            left: "160px",
          }}
        >
          <div className="rounded-lg shadow-xl p-4 min-w-[280px] border" style={{ backgroundColor: '#262626', borderColor: '#404040' }}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#ef4444' }} />
              <span className="font-semibold text-sm" style={{ color: '#ffffff' }}>{example.tooltip.title}</span>
            </div>
            <p className="text-xs mb-3" style={{ color: '#a3a3a3' }}>{example.tooltip.description}</p>
            <div className="flex items-center gap-2 text-xs" style={{ color: '#2dd4bf' }}>
              <span>→</span>
              <span className="font-medium">Fix: {example.tooltip.fix}</span>
            </div>
          </div>
        </div>
      </div>

      {/* UNFAULT badge */}
      <div className="absolute left-4 -bottom-8 text-[10px] tracking-wider">
        <span style={{ color: 'rgba(0, 0, 0, 0.5)' }} className="font-light">UNFAULT</span>
      </div>
    </div>
  )
}
