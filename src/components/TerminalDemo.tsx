import { useState, useEffect } from "react";

// Terminal colors matching modern dark themes
const colors = {
  bg: "#0d1117",
  bgLight: "#161b22",
  border: "#30363d",
  text: "#e6edf3",
  textMuted: "#8b949e",
  textDim: "#484f58",
  command: "#58a6ff",
  success: "#3fb950",
  warning: "#d29922",
  error: "#f85149",
  path: "#7ee787",
  cyan: "#79c0ff",
  orange: "#ffa657",
  blue: "#58a6ff",
  yellow: "#e3b341",
  rule: "#a5d6ff",
  white: "#ffffff",
};

interface OutputLine {
  type: "command" | "header" | "meta" | "summary" | "breakdown" | "severity" | "issue" | "issue-cont" | "blank";
  content: string;
  severity?: "high" | "medium" | "low";
  delay?: number;
}

const outputLines: OutputLine[] = [
  { type: "command", content: "unfault review" },
  { type: "header", content: "→ Analyzing fastapi-app... 186ms" },
  { type: "meta", content: "Languages: python" },
  { type: "meta", content: "Frameworks: fastapi" },
  { type: "meta", content: "Dimensions: stability · correctness · performance" },
  { type: "meta", content: "Reviewed: 1 file · parse 3ms · engine 40ms" },
  { type: "meta", content: "Cache: 100%  Trace: e8fd7a20" },
  { type: "blank", content: "" },
  { type: "summary", content: "⚠ Found 19 issues                    run with --fix to apply patches" },
  { type: "breakdown", content: "4 high · 15 medium" },
  { type: "blank", content: "" },
  { type: "severity", content: "🟠 High (4 issues)", severity: "high" },
  { type: "issue", content: "   [python.http.blocking_in_async] Blocking HTTP call via `requests.get` inside", severity: "high" },
  { type: "issue-cont", content: "      async function `get_posts`", severity: "high" },
  { type: "issue", content: "   [python.resilience.missing_circuit_breaker] HTTP call to external service in", severity: "high" },
  { type: "issue-cont", content: "      `get_user` lacks circuit breaker protection", severity: "high" },
  { type: "blank", content: "" },
  { type: "severity", content: "🟡 Medium (15 issues)", severity: "medium" },
  { type: "issue", content: "   [fastapi.missing_cors] FastAPI app `app` has no CORS middleware configured", severity: "medium" },
  { type: "issue", content: "   [python.fastapi.missing_exception_handler] FastAPI app `app` has no exception", severity: "medium" },
  { type: "issue-cont", content: "      handlers", severity: "medium" },
  { type: "issue", content: "   [python.fastapi.missing_input_validation] POST endpoint '/webhook' has typed", severity: "medium" },
  { type: "issue-cont", content: "      as `dict` body parameter `data` - use Pydantic model for validation", severity: "medium" },
  { type: "issue", content: "   [python.fastapi.missing_rate_limiting] FastAPI application lacks rate limiting", severity: "medium" },
];

function renderLine(line: OutputLine, index: number) {
  switch (line.type) {
    case "command":
      return (
        <div key={index}>
          <span style={{ color: colors.path }}>~/project</span>
          <span style={{ color: colors.textMuted }}> $ </span>
          <span style={{ color: colors.text }}>{line.content}</span>
        </div>
      );
    case "header":
      // Parse: "→ Analyzing X... Yms"
      const headerMatch = line.content.match(/^(→) (Analyzing )([^.]+)(\.\.\.)\s*(\d+ms)$/);
      if (headerMatch) {
        const [, arrow, prefix, name, dots, time] = headerMatch;
        return (
          <div key={index}>
            <span style={{ color: colors.cyan, fontWeight: "bold" }}>{arrow}</span>
            <span style={{ color: colors.white }}> {prefix}</span>
            <span style={{ color: colors.white }}>{name}</span>
            <span style={{ color: colors.white }}>{dots}</span>
            <span style={{ color: colors.textMuted }}> {time}</span>
          </div>
        );
      }
      return (
        <div key={index} style={{ color: colors.cyan }}>
          {line.content}
        </div>
      );
    case "meta":
      // Parse "Key: value" format with optional cyan values
      const metaMatch = line.content.match(/^([^:]+):\s*(.*)$/);
      if (metaMatch) {
        const [, key, value] = metaMatch;
        // Special handling for "Cache: X%  Trace: Y"
        const cacheTraceMatch = value.match(/^(\d+%)\s+Trace:\s*(.+)$/);
        if (cacheTraceMatch) {
          const [, cacheVal, traceVal] = cacheTraceMatch;
          return (
            <div key={index}>
              <span style={{ color: colors.textMuted }}>{key}: </span>
              <span style={{ color: colors.textMuted }}>{cacheVal}</span>
              <span style={{ color: colors.textMuted }}>  Trace: </span>
              <span style={{ color: colors.textMuted }}>{traceVal}</span>
            </div>
          );
        }
        // For "Reviewed: 1 file · parse 3ms · engine 40ms" - highlight the number
        const reviewedMatch = value.match(/^(\d+)\s+(file.*)$/);
        if (key === "Reviewed" && reviewedMatch) {
          const [, count, rest] = reviewedMatch;
          return (
            <div key={index}>
              <span style={{ color: colors.textMuted }}>{key}: </span>
              <span style={{ color: colors.success }}>{count}</span>
              <span style={{ color: colors.textMuted }}> {rest}</span>
            </div>
          );
        }
        return (
          <div key={index}>
            <span style={{ color: colors.textMuted }}>{key}: </span>
            <span style={{ color: colors.cyan }}>{value}</span>
          </div>
        );
      }
      return (
        <div key={index} style={{ color: colors.textMuted }}>
          {line.content}
        </div>
      );
    case "summary":
      // Parse "⚠ Found X issues" and optional hint
      const summaryMatch = line.content.match(/^(⚠)\s+Found\s+(\d+)\s+(issues?)\s*(.*)$/);
      if (summaryMatch) {
        const [, icon, count, issueWord, hint] = summaryMatch;
        return (
          <div key={index} style={{ display: "flex", justifyContent: "space-between" }}>
            <span>
              <span style={{ color: colors.warning }}>{icon}</span>
              <span style={{ color: colors.text }}> Found </span>
              <span style={{ color: colors.warning }}>{count}</span>
              <span style={{ color: colors.text }}> {issueWord}</span>
            </span>
            {hint && <span style={{ color: colors.textMuted }}>{hint.trim()}</span>}
          </div>
        );
      }
      return (
        <div key={index} style={{ color: colors.warning }}>
          {line.content}
        </div>
      );
    case "breakdown":
      // Parse "X high · Y medium · Z low"
      const parts = line.content.split(" · ");
      return (
        <div key={index}>
          {parts.map((part, i) => {
            const partMatch = part.match(/^(\d+)\s+(.+)$/);
            if (partMatch) {
              const [, num, level] = partMatch;
              const partColor = level === "high" ? colors.error : level === "medium" ? colors.warning : colors.blue;
              return (
                <span key={i}>
                  {i > 0 && <span style={{ color: colors.textMuted }}> · </span>}
                  <span style={{ color: partColor }}>{num}</span>
                  <span style={{ color: colors.text }}> {level}</span>
                </span>
              );
            }
            return <span key={i}>{part}</span>;
          })}
        </div>
      );
    case "severity":
      const severityColor =
        line.severity === "high"
          ? colors.orange
          : line.severity === "medium"
            ? colors.yellow
            : colors.blue;
      return (
        <div key={index} style={{ color: severityColor }}>
          {line.content}
        </div>
      );
    case "issue":
      // Parse the rule name in brackets
      const match = line.content.match(/^(\s*)\[([^\]]+)\]\s*(.*)$/);
      if (match) {
        const [, indent, rule, description] = match;
        return (
          <div key={index} style={{ color: colors.text }}>
            <span>{indent}</span>
            <span style={{ color: colors.cyan }}>[{rule}]</span>
            <span style={{ color: colors.textMuted }}> {description}</span>
          </div>
        );
      }
      return (
        <div key={index} style={{ color: colors.textMuted }}>
          {line.content}
        </div>
      );
    case "issue-cont":
      // Continuation line for wrapped issues
      return (
        <div key={index} style={{ color: colors.textMuted }}>
          {line.content}
        </div>
      );
    case "blank":
      return <div key={index}>&nbsp;</div>;
    default:
      return (
        <div key={index} style={{ color: colors.text }}>
          {line.content}
        </div>
      );
  }
}

export function TerminalDemo() {
  const [visibleLines, setVisibleLines] = useState(0);
  const totalLines = outputLines.length;

  useEffect(() => {
    if (visibleLines < totalLines) {
      // Faster reveal for meta lines, slower for issues
      const currentLine = outputLines[visibleLines];
      const delay =
        currentLine?.type === "meta" ? 60 :
        currentLine?.type === "blank" ? 40 :
        currentLine?.type === "command" ? 300 :
        currentLine?.type === "issue-cont" ? 40 :
        120;
      
      const timer = setTimeout(() => {
        setVisibleLines((v) => v + 1);
      }, delay);
      return () => clearTimeout(timer);
    } else {
      // Reset animation after a pause
      const resetTimer = setTimeout(() => {
        setVisibleLines(0);
      }, 5000);
      return () => clearTimeout(resetTimer);
    }
  }, [visibleLines, totalLines]);

  return (
    <div
      style={{
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow:
          "0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05)",
        fontFamily:
          "'SF Mono', 'Cascadia Code', 'Fira Code', Consolas, monospace",
        fontSize: "11px",
        lineHeight: "1.5",
        background: colors.bg,
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Title Bar */}
      <div
        style={{
          background: colors.bgLight,
          padding: "10px 16px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        {/* Window controls */}
        <div style={{ display: "flex", gap: "8px" }}>
          <div
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              background: "#ff5f57",
            }}
          />
          <div
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              background: "#febc2e",
            }}
          />
          <div
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              background: "#28c840",
            }}
          />
        </div>
        <span
          style={{
            color: colors.textMuted,
            fontSize: "13px",
            marginLeft: "8px",
          }}
        >
          Terminal
        </span>
      </div>

      {/* Terminal content */}
      <div
        style={{
          flex: 1,
          padding: "12px 16px",
          overflow: "hidden",
        }}
      >
        {outputLines.slice(0, visibleLines).map((line, index) => renderLine(line, index))}
        
        {/* Blinking cursor */}
        {visibleLines < totalLines && visibleLines > 0 && (
          <span
            style={{
              display: "inline-block",
              width: "7px",
              height: "14px",
              background: colors.text,
              animation: "blink 1s infinite",
              verticalAlign: "text-bottom",
            }}
          />
        )}
      </div>

      {/* Blinking cursor style */}
      <style>{`
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}

export default TerminalDemo;
