import { useState, useEffect, useCallback } from "react";

// VS Code Dark+ theme colors
const colors = {
  bg: "#1e1e1e",
  sidebarBg: "#252526",
  lineNumberBg: "#1e1e1e",
  lineNumber: "#858585",
  lineNumberActive: "#c6c6c6",
  activeLine: "#282828",
  string: "#ce9178",
  keyword: "#569cd6",
  function: "#dcdcaa",
  variable: "#9cdcfe",
  type: "#4ec9b0",
  number: "#b5cea8",
  comment: "#6a9955",
  operator: "#d4d4d4",
  punctuation: "#d4d4d4",
  parameter: "#9cdcfe",
  property: "#9cdcfe",
  decorator: "#dcdcaa",
  macro: "#569cd6",
  warningText: "#cca700",
  errorText: "#f14c4c",
  problemsHeaderBg: "#252526",
  problemsBg: "#1e1e1e",
};

// Helper to create indentation
const indent = (n: number) => "    ".repeat(n);

interface CodeLine {
  number: number;
  content: React.ReactNode;
  hasWarning?: boolean;
  hasError?: boolean;
  // Character offset from start of line (0-indexed, including indentation)
  errorStart?: number;
  // Number of characters to underline
  errorLength?: number;
}

interface PatternExample {
  id: string;
  filename: string;
  language: "python" | "go" | "typescript" | "rust";
  dimension: string;
  dimensionColor: string;
  rule: string;
  beforeCode: CodeLine[];
  afterCode: CodeLine[];
  diagnostic: {
    severity: "warning" | "error";
    message: string;
    line: number;
    column: number;
  };
}

// Pattern 1: HTTP Timeout (Python) - Simple, Reliability
const httpTimeoutPattern: PatternExample = {
  id: "http-timeout",
  filename: "api.py",
  language: "python",
  dimension: "Reliability",
  dimensionColor: "#cca700",
  rule: "http-timeout",
  diagnostic: {
    severity: "warning",
    message: "HTTP request without timeout can hang indefinitely",
    line: 5,
    column: 12,
  },
  beforeCode: [
    {
      number: 1,
      content: (
        <>
          <span style={{ color: colors.keyword }}>import</span>{" "}
          <span style={{ color: colors.variable }}>requests</span>
        </>
      ),
    },
    { number: 2, content: "" },
    {
      number: 3,
      content: (
        <>
          <span style={{ color: colors.keyword }}>def</span>{" "}
          <span style={{ color: colors.function }}>fetch_user</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.parameter }}>user_id</span>
          <span style={{ color: colors.punctuation }}>):</span>
        </>
      ),
    },
    {
      number: 4,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.variable }}>url</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.keyword }}>f</span>
          <span style={{ color: colors.string }}>"https://api.io/users/</span>
          <span style={{ color: colors.punctuation }}>{"{"}</span>
          <span style={{ color: colors.variable }}>user_id</span>
          <span style={{ color: colors.punctuation }}>{"}"}</span>
          <span style={{ color: colors.string }}>"</span>
        </>
      ),
    },
    {
      number: 5,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.variable }}>response</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.variable }}>requests</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>get</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>url</span>
          <span style={{ color: colors.punctuation }}>)</span>
        </>
      ),
      hasWarning: true,
      errorStart: 16, // "requests.get(url)" starts at char 16 (4 spaces + "response = ")
      errorLength: 16, // "requests.get(url)"
    },
    {
      number: 6,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>return</span>{" "}
          <span style={{ color: colors.variable }}>response</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>json</span>
          <span style={{ color: colors.punctuation }}>()</span>
        </>
      ),
    },
  ],
  afterCode: [
    {
      number: 1,
      content: (
        <>
          <span style={{ color: colors.keyword }}>import</span>{" "}
          <span style={{ color: colors.variable }}>requests</span>
        </>
      ),
    },
    { number: 2, content: "" },
    {
      number: 3,
      content: (
        <>
          <span style={{ color: colors.keyword }}>def</span>{" "}
          <span style={{ color: colors.function }}>fetch_user</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.parameter }}>user_id</span>
          <span style={{ color: colors.punctuation }}>):</span>
        </>
      ),
    },
    {
      number: 4,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.variable }}>url</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.keyword }}>f</span>
          <span style={{ color: colors.string }}>"https://api.io/users/</span>
          <span style={{ color: colors.punctuation }}>{"{"}</span>
          <span style={{ color: colors.variable }}>user_id</span>
          <span style={{ color: colors.punctuation }}>{"}"}</span>
          <span style={{ color: colors.string }}>"</span>
        </>
      ),
    },
    {
      number: 5,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.variable }}>response</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.variable }}>requests</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>get</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>url</span>
          <span style={{ color: colors.punctuation }}>, </span>
          <span style={{ color: colors.parameter }}>timeout</span>
          <span style={{ color: colors.operator }}>=</span>
          <span style={{ color: colors.number }}>30</span>
          <span style={{ color: colors.punctuation }}>)</span>
        </>
      ),
    },
    {
      number: 6,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>return</span>{" "}
          <span style={{ color: colors.variable }}>response</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>json</span>
          <span style={{ color: colors.punctuation }}>()</span>
        </>
      ),
    },
  ],
};

// Pattern 2: Unwrap in Production (Rust) - Simple, Reliability
const rustUnwrapPattern: PatternExample = {
  id: "unwrap-in-prod",
  filename: "config.rs",
  language: "rust",
  dimension: "Reliability",
  dimensionColor: "#cca700",
  rule: "unwrap-in-production",
  diagnostic: {
    severity: "error",
    message: "unwrap() will panic on None - use ? or handle the error",
    line: 4,
    column: 29,
  },
  beforeCode: [
    {
      number: 1,
      content: (
        <>
          <span style={{ color: colors.keyword }}>pub fn</span>{" "}
          <span style={{ color: colors.function }}>load_config</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.parameter }}>path</span>
          <span style={{ color: colors.punctuation }}>:</span>{" "}
          <span style={{ color: colors.operator }}>&</span>
          <span style={{ color: colors.type }}>str</span>
          <span style={{ color: colors.punctuation }}>)</span>{" "}
          <span style={{ color: colors.punctuation }}>-&gt;</span>{" "}
          <span style={{ color: colors.type }}>Config</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>
        </>
      ),
    },
    {
      number: 2,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>let</span>{" "}
          <span style={{ color: colors.variable }}>content</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.variable }}>std</span>
          <span style={{ color: colors.punctuation }}>::</span>
          <span style={{ color: colors.variable }}>fs</span>
          <span style={{ color: colors.punctuation }}>::</span>
          <span style={{ color: colors.function }}>read_to_string</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>path</span>
          <span style={{ color: colors.punctuation }}>)</span>
        </>
      ),
    },
    {
      number: 3,
      content: (
        <>
          {indent(2)}
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>unwrap</span>
          <span style={{ color: colors.punctuation }}>();</span>
        </>
      ),
      hasError: true,
      errorStart: 8, // 8 spaces indent + "."
      errorLength: 8, // ".unwrap()"
    },
    {
      number: 4,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.variable }}>serde_json</span>
          <span style={{ color: colors.punctuation }}>::</span>
          <span style={{ color: colors.function }}>from_str</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.operator }}>&</span>
          <span style={{ color: colors.variable }}>content</span>
          <span style={{ color: colors.punctuation }}>)</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>unwrap</span>
          <span style={{ color: colors.punctuation }}>()</span>
        </>
      ),
    },
    {
      number: 5,
      content: <span style={{ color: colors.punctuation }}>{"}"}</span>,
    },
  ],
  afterCode: [
    {
      number: 1,
      content: (
        <>
          <span style={{ color: colors.keyword }}>pub fn</span>{" "}
          <span style={{ color: colors.function }}>load_config</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.parameter }}>path</span>
          <span style={{ color: colors.punctuation }}>:</span>{" "}
          <span style={{ color: colors.operator }}>&</span>
          <span style={{ color: colors.type }}>str</span>
          <span style={{ color: colors.punctuation }}>)</span>{" "}
          <span style={{ color: colors.punctuation }}>-&gt;</span>{" "}
          <span style={{ color: colors.type }}>Result</span>
          <span style={{ color: colors.punctuation }}>&lt;</span>
          <span style={{ color: colors.type }}>Config</span>
          <span style={{ color: colors.punctuation }}>&gt;</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>
        </>
      ),
    },
    {
      number: 2,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>let</span>{" "}
          <span style={{ color: colors.variable }}>content</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.variable }}>std</span>
          <span style={{ color: colors.punctuation }}>::</span>
          <span style={{ color: colors.variable }}>fs</span>
          <span style={{ color: colors.punctuation }}>::</span>
          <span style={{ color: colors.function }}>read_to_string</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>path</span>
          <span style={{ color: colors.punctuation }}>)?;</span>
        </>
      ),
    },
    {
      number: 3,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>let</span>{" "}
          <span style={{ color: colors.variable }}>config</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.variable }}>serde_json</span>
          <span style={{ color: colors.punctuation }}>::</span>
          <span style={{ color: colors.function }}>from_str</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.operator }}>&</span>
          <span style={{ color: colors.variable }}>content</span>
          <span style={{ color: colors.punctuation }}>)?;</span>
        </>
      ),
    },
    {
      number: 4,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.type }}>Ok</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>config</span>
          <span style={{ color: colors.punctuation }}>)</span>
        </>
      ),
    },
    {
      number: 5,
      content: <span style={{ color: colors.punctuation }}>{"}"}</span>,
    },
  ],
};

// Pattern 3: Missing Error Handling (TypeScript) - Simple, Reliability
const tsAsyncErrorPattern: PatternExample = {
  id: "async-no-catch",
  filename: "api.ts",
  language: "typescript",
  dimension: "Reliability",
  dimensionColor: "#cca700",
  rule: "async-no-error-handling",
  diagnostic: {
    severity: "warning",
    message: "Async function without try-catch may crash on network errors",
    line: 2,
    column: 5,
  },
  beforeCode: [
    {
      number: 1,
      content: (
        <>
          <span style={{ color: colors.keyword }}>async function</span>{" "}
          <span style={{ color: colors.function }}>fetchUser</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.parameter }}>id</span>
          <span style={{ color: colors.punctuation }}>:</span>{" "}
          <span style={{ color: colors.type }}>string</span>
          <span style={{ color: colors.punctuation }}>)</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>
        </>
      ),
    },
    {
      number: 2,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>const</span>{" "}
          <span style={{ color: colors.variable }}>res</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.keyword }}>await</span>{" "}
          <span style={{ color: colors.function }}>fetch</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.string }}>`/api/users/${"{"}</span>
          <span style={{ color: colors.variable }}>id</span>
          <span style={{ color: colors.string }}>{"}"}`</span>
          <span style={{ color: colors.punctuation }}>);</span>
        </>
      ),
      hasWarning: true,
      errorStart: 18, // "await fetch(...)" starts after "    const res = "
      errorLength: 22, // "await fetch(`/api/users/${id}`)"
    },
    {
      number: 3,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>return</span>{" "}
          <span style={{ color: colors.variable }}>res</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>json</span>
          <span style={{ color: colors.punctuation }}>();</span>
        </>
      ),
    },
    {
      number: 4,
      content: <span style={{ color: colors.punctuation }}>{"}"}</span>,
    },
  ],
  afterCode: [
    {
      number: 1,
      content: (
        <>
          <span style={{ color: colors.keyword }}>async function</span>{" "}
          <span style={{ color: colors.function }}>fetchUser</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.parameter }}>id</span>
          <span style={{ color: colors.punctuation }}>:</span>{" "}
          <span style={{ color: colors.type }}>string</span>
          <span style={{ color: colors.punctuation }}>)</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>
        </>
      ),
    },
    {
      number: 2,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>try</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>
        </>
      ),
    },
    {
      number: 3,
      content: (
        <>
          {indent(2)}
          <span style={{ color: colors.keyword }}>const</span>{" "}
          <span style={{ color: colors.variable }}>res</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.keyword }}>await</span>{" "}
          <span style={{ color: colors.function }}>fetch</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.string }}>`/api/users/${"{"}</span>
          <span style={{ color: colors.variable }}>id</span>
          <span style={{ color: colors.string }}>{"}"}`</span>
          <span style={{ color: colors.punctuation }}>);</span>
        </>
      ),
    },
    {
      number: 4,
      content: (
        <>
          {indent(2)}
          <span style={{ color: colors.keyword }}>return</span>{" "}
          <span style={{ color: colors.variable }}>res</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>json</span>
          <span style={{ color: colors.punctuation }}>();</span>
        </>
      ),
    },
    {
      number: 5,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.punctuation }}>{"}"}</span>{" "}
          <span style={{ color: colors.keyword }}>catch</span>{" "}
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>e</span>
          <span style={{ color: colors.punctuation }}>)</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>{" "}
          <span style={{ color: colors.keyword }}>return</span>{" "}
          <span style={{ color: colors.keyword }}>null</span>
          <span style={{ color: colors.punctuation }}>;</span>{" "}
          <span style={{ color: colors.punctuation }}>{"}"}</span>
        </>
      ),
    },
    {
      number: 6,
      content: <span style={{ color: colors.punctuation }}>{"}"}</span>,
    },
  ],
};

// Pattern 4: Goroutine Leak (Go) - Complex, Performance
const goroutineLeakPattern: PatternExample = {
  id: "goroutine-leak",
  filename: "worker.go",
  language: "go",
  dimension: "Performance",
  dimensionColor: "#4ec9b0",
  rule: "goroutine-leak",
  diagnostic: {
    severity: "warning",
    message: "Goroutine may leak - channel is never closed",
    line: 3,
    column: 5,
  },
  beforeCode: [
    {
      number: 1,
      content: (
        <>
          <span style={{ color: colors.keyword }}>func</span>{" "}
          <span style={{ color: colors.function }}>Producer</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.parameter }}>ctx</span>{" "}
          <span style={{ color: colors.type }}>context.Context</span>
          <span style={{ color: colors.punctuation }}>)</span>{" "}
          <span style={{ color: colors.keyword }}>chan</span>{" "}
          <span style={{ color: colors.type }}>int</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>
        </>
      ),
    },
    {
      number: 2,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.variable }}>ch</span>
          <span style={{ color: colors.operator }}> := </span>
          <span style={{ color: colors.function }}>make</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.keyword }}>chan</span>{" "}
          <span style={{ color: colors.type }}>int</span>
          <span style={{ color: colors.punctuation }}>)</span>
        </>
      ),
    },
    {
      number: 3,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>go</span>{" "}
          <span style={{ color: colors.keyword }}>func</span>
          <span style={{ color: colors.punctuation }}>()</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>
        </>
      ),
      hasWarning: true,
      errorStart: 4, // starts after indent
      errorLength: 11, // "go func() {"
    },
    {
      number: 4,
      content: (
        <>
          {indent(2)}
          <span style={{ color: colors.keyword }}>for</span>{" "}
          <span style={{ color: colors.variable }}>i</span>
          <span style={{ color: colors.operator }}> := </span>
          <span style={{ color: colors.number }}>0</span>
          <span style={{ color: colors.punctuation }}>;</span>{" "}
          <span style={{ color: colors.variable }}>i</span>
          <span style={{ color: colors.operator }}> &lt; </span>
          <span style={{ color: colors.number }}>100</span>
          <span style={{ color: colors.punctuation }}>;</span>{" "}
          <span style={{ color: colors.variable }}>i</span>
          <span style={{ color: colors.operator }}>++</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>{" "}
          <span style={{ color: colors.variable }}>ch</span>
          <span style={{ color: colors.operator }}> &lt;- </span>
          <span style={{ color: colors.variable }}>i</span>{" "}
          <span style={{ color: colors.punctuation }}>{"}"}</span>
        </>
      ),
    },
    {
      number: 5,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.punctuation }}>{"}()"}</span>
        </>
      ),
    },
    {
      number: 6,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>return</span>{" "}
          <span style={{ color: colors.variable }}>ch</span>
        </>
      ),
    },
    {
      number: 7,
      content: <span style={{ color: colors.punctuation }}>{"}"}</span>,
    },
  ],
  afterCode: [
    {
      number: 1,
      content: (
        <>
          <span style={{ color: colors.keyword }}>func</span>{" "}
          <span style={{ color: colors.function }}>Producer</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.parameter }}>ctx</span>{" "}
          <span style={{ color: colors.type }}>context.Context</span>
          <span style={{ color: colors.punctuation }}>)</span>{" "}
          <span style={{ color: colors.keyword }}>chan</span>{" "}
          <span style={{ color: colors.type }}>int</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>
        </>
      ),
    },
    {
      number: 2,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.variable }}>ch</span>
          <span style={{ color: colors.operator }}> := </span>
          <span style={{ color: colors.function }}>make</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.keyword }}>chan</span>{" "}
          <span style={{ color: colors.type }}>int</span>
          <span style={{ color: colors.punctuation }}>)</span>
        </>
      ),
    },
    {
      number: 3,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>go</span>{" "}
          <span style={{ color: colors.keyword }}>func</span>
          <span style={{ color: colors.punctuation }}>()</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>
        </>
      ),
    },
    {
      number: 4,
      content: (
        <>
          {indent(2)}
          <span style={{ color: colors.keyword }}>defer</span>{" "}
          <span style={{ color: colors.function }}>close</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>ch</span>
          <span style={{ color: colors.punctuation }}>)</span>
        </>
      ),
    },
    {
      number: 5,
      content: (
        <>
          {indent(2)}
          <span style={{ color: colors.keyword }}>for</span>{" "}
          <span style={{ color: colors.variable }}>i</span>
          <span style={{ color: colors.operator }}> := </span>
          <span style={{ color: colors.number }}>0</span>
          <span style={{ color: colors.punctuation }}>;</span>{" "}
          <span style={{ color: colors.variable }}>i</span>
          <span style={{ color: colors.operator }}> &lt; </span>
          <span style={{ color: colors.number }}>100</span>
          <span style={{ color: colors.punctuation }}>;</span>{" "}
          <span style={{ color: colors.variable }}>i</span>
          <span style={{ color: colors.operator }}>++</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>{" "}
          <span style={{ color: colors.variable }}>ch</span>
          <span style={{ color: colors.operator }}> &lt;- </span>
          <span style={{ color: colors.variable }}>i</span>{" "}
          <span style={{ color: colors.punctuation }}>{"}"}</span>
        </>
      ),
    },
    {
      number: 6,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.punctuation }}>{"}()"}</span>
        </>
      ),
    },
    {
      number: 7,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>return</span>{" "}
          <span style={{ color: colors.variable }}>ch</span>
        </>
      ),
    },
    {
      number: 8,
      content: <span style={{ color: colors.punctuation }}>{"}"}</span>,
    },
  ],
};

// Pattern 5: N+1 Query (Python) - Complex, Performance
const nPlusOnePattern: PatternExample = {
  id: "n-plus-one",
  filename: "views.py",
  language: "python",
  dimension: "Performance",
  dimensionColor: "#4ec9b0",
  rule: "n-plus-one-query",
  diagnostic: {
    severity: "warning",
    message: "N+1 query detected - use select_related or prefetch_related",
    line: 4,
    column: 9,
  },
  beforeCode: [
    {
      number: 1,
      content: (
        <>
          <span style={{ color: colors.keyword }}>def</span>{" "}
          <span style={{ color: colors.function }}>get_orders</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.parameter }}>request</span>
          <span style={{ color: colors.punctuation }}>):</span>
        </>
      ),
    },
    {
      number: 2,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.variable }}>orders</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.type }}>Order</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.variable }}>objects</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>all</span>
          <span style={{ color: colors.punctuation }}>()</span>
        </>
      ),
    },
    {
      number: 3,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>for</span>{" "}
          <span style={{ color: colors.variable }}>order</span>{" "}
          <span style={{ color: colors.keyword }}>in</span>{" "}
          <span style={{ color: colors.variable }}>orders</span>
          <span style={{ color: colors.punctuation }}>:</span>
        </>
      ),
    },
    {
      number: 4,
      content: (
        <>
          {indent(2)}
          <span style={{ color: colors.function }}>print</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>order</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.property }}>customer</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.property }}>name</span>
          <span style={{ color: colors.punctuation }}>)</span>
          {"  "}
          <span style={{ color: colors.comment }}># N+1!</span>
        </>
      ),
      hasWarning: true,
      errorStart: 14, // "order.customer.name" position
      errorLength: 19, // "order.customer.name"
    },
    {
      number: 5,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>return</span>{" "}
          <span style={{ color: colors.variable }}>orders</span>
        </>
      ),
    },
  ],
  afterCode: [
    {
      number: 1,
      content: (
        <>
          <span style={{ color: colors.keyword }}>def</span>{" "}
          <span style={{ color: colors.function }}>get_orders</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.parameter }}>request</span>
          <span style={{ color: colors.punctuation }}>):</span>
        </>
      ),
    },
    {
      number: 2,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.variable }}>orders</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.type }}>Order</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.variable }}>objects</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>select_related</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.string }}>"customer"</span>
          <span style={{ color: colors.punctuation }}>)</span>
        </>
      ),
    },
    {
      number: 3,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>for</span>{" "}
          <span style={{ color: colors.variable }}>order</span>{" "}
          <span style={{ color: colors.keyword }}>in</span>{" "}
          <span style={{ color: colors.variable }}>orders</span>
          <span style={{ color: colors.punctuation }}>:</span>
        </>
      ),
    },
    {
      number: 4,
      content: (
        <>
          {indent(2)}
          <span style={{ color: colors.function }}>print</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>order</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.property }}>customer</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.property }}>name</span>
          <span style={{ color: colors.punctuation }}>)</span>
          {"  "}
          <span style={{ color: colors.comment }}># 1 query</span>
        </>
      ),
    },
    {
      number: 5,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>return</span>{" "}
          <span style={{ color: colors.variable }}>orders</span>
        </>
      ),
    },
  ],
};

// Pattern 6: Missing Observability (TypeScript) - Complex, Observability
const missingTracingPattern: PatternExample = {
  id: "missing-tracing",
  filename: "service.ts",
  language: "typescript",
  dimension: "Observability",
  dimensionColor: "#ff4db0",
  rule: "missing-tracing",
  diagnostic: {
    severity: "warning",
    message: "Add tracing span for distributed request tracking",
    line: 2,
    column: 5,
  },
  beforeCode: [
    {
      number: 1,
      content: (
        <>
          <span style={{ color: colors.keyword }}>async function</span>{" "}
          <span style={{ color: colors.function }}>processPayment</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.parameter }}>order</span>
          <span style={{ color: colors.punctuation }}>:</span>{" "}
          <span style={{ color: colors.type }}>Order</span>
          <span style={{ color: colors.punctuation }}>)</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>
        </>
      ),
    },
    {
      number: 2,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>const</span>{" "}
          <span style={{ color: colors.variable }}>result</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.keyword }}>await</span>{" "}
          <span style={{ color: colors.variable }}>stripe</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>charge</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>order</span>
          <span style={{ color: colors.punctuation }}>);</span>
        </>
      ),
      hasWarning: true,
      errorStart: 21, // "stripe.charge(order)" position
      errorLength: 20, // "stripe.charge(order)"
    },
    {
      number: 3,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>await</span>{" "}
          <span style={{ color: colors.function }}>sendEmail</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>order</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.property }}>email</span>
          <span style={{ color: colors.punctuation }}>);</span>
        </>
      ),
    },
    {
      number: 4,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>return</span>{" "}
          <span style={{ color: colors.variable }}>result</span>
          <span style={{ color: colors.punctuation }}>;</span>
        </>
      ),
    },
    {
      number: 5,
      content: <span style={{ color: colors.punctuation }}>{"}"}</span>,
    },
  ],
  afterCode: [
    {
      number: 1,
      content: (
        <>
          <span style={{ color: colors.keyword }}>async function</span>{" "}
          <span style={{ color: colors.function }}>processPayment</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.parameter }}>order</span>
          <span style={{ color: colors.punctuation }}>:</span>{" "}
          <span style={{ color: colors.type }}>Order</span>
          <span style={{ color: colors.punctuation }}>)</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>
        </>
      ),
    },
    {
      number: 2,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.keyword }}>return</span>{" "}
          <span style={{ color: colors.variable }}>tracer</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>startSpan</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.string }}>"payment"</span>
          <span style={{ color: colors.punctuation }}>,</span>{" "}
          <span style={{ color: colors.keyword }}>async</span>{" "}
          <span style={{ color: colors.punctuation }}>()</span>{" "}
          <span style={{ color: colors.punctuation }}>=&gt;</span>{" "}
          <span style={{ color: colors.punctuation }}>{"{"}</span>
        </>
      ),
    },
    {
      number: 3,
      content: (
        <>
          {indent(2)}
          <span style={{ color: colors.keyword }}>const</span>{" "}
          <span style={{ color: colors.variable }}>result</span>
          <span style={{ color: colors.operator }}> = </span>
          <span style={{ color: colors.keyword }}>await</span>{" "}
          <span style={{ color: colors.variable }}>stripe</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.function }}>charge</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>order</span>
          <span style={{ color: colors.punctuation }}>);</span>
        </>
      ),
    },
    {
      number: 4,
      content: (
        <>
          {indent(2)}
          <span style={{ color: colors.keyword }}>await</span>{" "}
          <span style={{ color: colors.function }}>sendEmail</span>
          <span style={{ color: colors.punctuation }}>(</span>
          <span style={{ color: colors.variable }}>order</span>
          <span style={{ color: colors.punctuation }}>.</span>
          <span style={{ color: colors.property }}>email</span>
          <span style={{ color: colors.punctuation }}>);</span>
        </>
      ),
    },
    {
      number: 5,
      content: (
        <>
          {indent(2)}
          <span style={{ color: colors.keyword }}>return</span>{" "}
          <span style={{ color: colors.variable }}>result</span>
          <span style={{ color: colors.punctuation }}>;</span>
        </>
      ),
    },
    {
      number: 6,
      content: (
        <>
          {indent(1)}
          <span style={{ color: colors.punctuation }}>{"})"}</span>
          <span style={{ color: colors.punctuation }}>;</span>
        </>
      ),
    },
    {
      number: 7,
      content: <span style={{ color: colors.punctuation }}>{"}"}</span>,
    },
  ],
};

const patterns: PatternExample[] = [
  httpTimeoutPattern,
  rustUnwrapPattern,
  tsAsyncErrorPattern,
  goroutineLeakPattern,
  nPlusOnePattern,
  missingTracingPattern,
];

const languageIcons: Record<string, React.ReactNode> = {
  python: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M5.48 2L2 5.48V12.52L5.48 16H12.52L16 12.52V5.48L12.52 2H5.48Z"
        fill="#3572A5"
      />
      <text
        x="8"
        y="11"
        textAnchor="middle"
        fill="white"
        fontSize="7"
        fontWeight="bold"
      >
        PY
      </text>
    </svg>
  ),
  go: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M5.48 2L2 5.48V12.52L5.48 16H12.52L16 12.52V5.48L12.52 2H5.48Z"
        fill="#00ADD8"
      />
      <text
        x="8"
        y="11"
        textAnchor="middle"
        fill="white"
        fontSize="7"
        fontWeight="bold"
      >
        GO
      </text>
    </svg>
  ),
  typescript: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect width="16" height="16" fill="#3178C6" rx="2" />
      <text
        x="8"
        y="11"
        textAnchor="middle"
        fill="white"
        fontSize="7"
        fontWeight="bold"
      >
        TS
      </text>
    </svg>
  ),
  rust: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="7" fill="#DEA584" />
      <text
        x="8"
        y="11"
        textAnchor="middle"
        fill="#1a1a1a"
        fontSize="7"
        fontWeight="bold"
      >
        RS
      </text>
    </svg>
  ),
};

export function VSCodeDemo() {
  const [currentPattern, setCurrentPattern] = useState(0);
  const [showAfter, setShowAfter] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const pattern = patterns[currentPattern];
  const currentCode = showAfter ? pattern.afterCode : pattern.beforeCode;
  const showDiagnostic = !showAfter;

  const gotoPattern = useCallback(
    (index: number) => {
      if (index === currentPattern) return;
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentPattern(index);
        setShowAfter(false);
        setIsAnimating(false);
      }, 200);
    },
    [currentPattern]
  );

  const nextPattern = useCallback(() => {
    gotoPattern((currentPattern + 1) % patterns.length);
  }, [currentPattern, gotoPattern]);

  const prevPattern = useCallback(() => {
    gotoPattern((currentPattern - 1 + patterns.length) % patterns.length);
  }, [currentPattern, gotoPattern]);

  // Auto-toggle fix every 3 seconds, then move to next pattern
  useEffect(() => {
    const interval: ReturnType<typeof setInterval> = setInterval(() => {
      if (!showAfter) {
        setIsAnimating(true);
        setTimeout(() => {
          setShowAfter(true);
          setIsAnimating(false);
        }, 200);
      } else {
        nextPattern();
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [showAfter, nextPattern]);

  return (
    <div
      style={{
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow:
          "0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)",
        fontFamily:
          "'Cascadia Code', 'Fira Code', Consolas, 'Courier New', monospace",
        fontSize: "14px",
        lineHeight: "1.5",
        maxWidth: "100%",
      }}
    >
      {/* Title Bar */}
      <div
        style={{
          background: "#323233",
          padding: "8px 16px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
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
        {/* File tab */}
        <div
          style={{
            marginLeft: "16px",
            background: colors.bg,
            padding: "4px 12px",
            borderRadius: "4px 4px 0 0",
            color: "#cccccc",
            fontSize: "13px",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          {languageIcons[pattern.language]}
          {pattern.filename}
        </div>
        {/* Dimension badge */}
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span
            style={{
              fontSize: "11px",
              color: pattern.dimensionColor,
              padding: "2px 8px",
              background: `${pattern.dimensionColor}20`,
              borderRadius: "4px",
              fontWeight: 500,
            }}
          >
            {pattern.dimension}
          </span>
          <span
            style={{
              fontSize: "11px",
              color: showAfter ? "#4ec9b0" : colors.warningText,
              padding: "2px 8px",
              background: showAfter
                ? "rgba(78, 201, 176, 0.15)"
                : "rgba(204, 167, 0, 0.15)",
              borderRadius: "4px",
              transition: "all 0.3s ease",
            }}
          >
            {showAfter
              ? "✓ Fixed"
              : pattern.diagnostic.severity === "error"
                ? "✗ 1 Error"
                : "⚠ 1 Warning"}
          </span>
        </div>
      </div>

      {/* Editor content */}
      <div
        style={{
          display: "flex",
          background: colors.bg,
          minHeight: "360px",
          opacity: isAnimating ? 0.5 : 1,
          transition: "opacity 0.2s ease",
        }}
      >
        {/* Line numbers */}
        <div
          style={{
            background: colors.lineNumberBg,
            padding: "12px 0",
            textAlign: "right",
            color: colors.lineNumber,
            userSelect: "none",
            borderRight: "1px solid #2d2d2d",
          }}
        >
          {currentCode.map((line) => (
            <div
              key={line.number}
              style={{
                padding: "0 16px 0 24px",
                height: "21px",
                color:
                  (line.hasWarning || line.hasError) && !showAfter
                    ? colors.lineNumberActive
                    : colors.lineNumber,
              }}
            >
              {line.number}
            </div>
          ))}
        </div>

        {/* Code content */}
        <div
          style={{
            flex: 1,
            padding: "12px 0",
            overflow: "hidden",
          }}
        >
          {currentCode.map((line) => (
            <div
              key={line.number}
              style={{
                padding: "0 16px",
                height: "21px",
                background:
                  (line.hasWarning || line.hasError) && !showAfter
                    ? colors.activeLine
                    : "transparent",
                position: "relative",
                whiteSpace: "pre",
              }}
            >
              <span style={{ color: colors.punctuation, whiteSpace: "pre" }}>{line.content}</span>
              {/* Warning/Error squiggly underline - positioned relative to text start (after 16px padding) */}
              {(line.hasWarning || line.hasError) && !showAfter && line.errorStart !== undefined && line.errorLength !== undefined && (
                <span
                  style={{
                    position: "absolute",
                    left: `${line.errorStart}ch`,
                    width: `${line.errorLength}ch`,
                    bottom: "4px",
                    height: "2px",
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='2'%3E%3Cpath d='M0 1.5 L1 0 L2 1.5 L3 0 L4 1.5' stroke='${encodeURIComponent(line.hasError ? colors.errorText : colors.warningText)}' fill='none'/%3E%3C/svg%3E")`,
                    backgroundRepeat: "repeat-x",
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Problems panel */}
      <div
        style={{
          borderTop: "1px solid #2d2d2d",
          background: colors.problemsHeaderBg,
        }}
      >
        {/* Panel header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            padding: "6px 16px",
            fontSize: "12px",
            borderBottom: "1px solid #2d2d2d",
          }}
        >
          <span
            style={{
              color: "#cccccc",
              fontWeight: 500,
              borderBottom: "2px solid #007acc",
              paddingBottom: "4px",
              marginBottom: "-7px",
            }}
          >
            PROBLEMS
          </span>
          <span style={{ color: "#858585" }}>OUTPUT</span>
          <span style={{ color: "#858585" }}>TERMINAL</span>
        </div>

        {/* Problems list */}
        <div
          style={{
            background: colors.problemsBg,
            padding: "8px 0",
            minHeight: "48px",
            maxHeight: "60px",
            overflow: "hidden",
          }}
        >
          {showDiagnostic ? (
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "8px",
                padding: "4px 16px",
              }}
            >
              {/* Warning/Error icon */}
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill={
                  pattern.diagnostic.severity === "error"
                    ? colors.errorText
                    : colors.warningText
                }
                style={{ flexShrink: 0, marginTop: "2px" }}
              >
                {pattern.diagnostic.severity === "error" ? (
                  <path d="M8 0a8 8 0 100 16A8 8 0 008 0zm0 11.5a1 1 0 110-2 1 1 0 010 2zm1-3.5a1 1 0 01-2 0V4.5a1 1 0 012 0V8z" />
                ) : (
                  <path d="M7.56 1.43L.7 13.43c-.23.4.06.9.5.9h13.73c.44 0 .73-.5.5-.9L8.57 1.43c-.23-.4-.78-.4-1.01 0zM8 5.5c.28 0 .5.22.5.5v3c0 .28-.22.5-.5.5s-.5-.22-.5-.5V6c0-.28.22-.5.5-.5zm0 6a.75.75 0 100-1.5.75.75 0 000 1.5z" />
                )}
              </svg>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    color: "#cccccc",
                    fontSize: "13px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {pattern.diagnostic.message}
                </div>
                <div
                  style={{
                    color: "#858585",
                    fontSize: "12px",
                    display: "flex",
                    gap: "8px",
                    marginTop: "2px",
                  }}
                >
                  <span
                    style={{
                      color:
                        pattern.diagnostic.severity === "error"
                          ? colors.errorText
                          : colors.warningText,
                    }}
                  >
                    unfault({pattern.rule})
                  </span>
                  <span>
                    [Ln {pattern.diagnostic.line}, Col{" "}
                    {pattern.diagnostic.column}]
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "40px",
                color: "#6a9955",
                fontSize: "13px",
                gap: "8px",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="#6a9955">
                <path d="M8 0a8 8 0 100 16A8 8 0 008 0zm3.78 5.28l-4.5 6a.75.75 0 01-1.14.06l-2.25-2.25a.75.75 0 111.06-1.06l1.65 1.65 3.95-5.28a.75.75 0 011.23.88z" />
              </svg>
              No problems found
            </div>
          )}
        </div>
      </div>

      {/* Control bar */}
      <div
        style={{
          background: "#007acc",
          padding: "8px 16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "12px",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {/* Navigation arrows */}
          <button
            onClick={prevPattern}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "none",
              padding: "4px 8px",
              borderRadius: "4px",
              color: "white",
              cursor: "pointer",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
            }}
            aria-label="Previous pattern"
          >
            ←
          </button>

          {/* Carousel dots */}
          <div style={{ display: "flex", gap: "6px" }}>
            {patterns.map((_, idx) => (
              <button
                key={idx}
                onClick={() => gotoPattern(idx)}
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background:
                    idx === currentPattern
                      ? "white"
                      : "rgba(255,255,255,0.35)",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                  transition: "all 0.2s ease",
                }}
                aria-label={`Go to pattern ${idx + 1}`}
              />
            ))}
          </div>

          <button
            onClick={nextPattern}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "none",
              padding: "4px 8px",
              borderRadius: "4px",
              color: "white",
              cursor: "pointer",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
            }}
            aria-label="Next pattern"
          >
            →
          </button>
        </div>

        <span style={{ opacity: 0.9 }}>
          {showAfter
            ? "✓ Issue fixed with one-click"
            : `↻ ${pattern.rule} detected`}
        </span>

        <button
          onClick={() => {
            setIsAnimating(true);
            setTimeout(() => {
              setShowAfter(!showAfter);
              setIsAnimating(false);
            }, 200);
          }}
          style={{
            background: "rgba(255,255,255,0.2)",
            border: "none",
            padding: "4px 12px",
            borderRadius: "4px",
            color: "white",
            cursor: "pointer",
            fontSize: "12px",
          }}
        >
          {showAfter ? "Show Before" : "Apply Fix"}
        </button>
      </div>
    </div>
  );
}

export default VSCodeDemo;