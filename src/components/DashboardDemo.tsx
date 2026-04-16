import { useState, useEffect, useRef } from "react";

// Mini dashboard demo for landing page (Light Theme)
export function DashboardDemo() {
  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(null);
  const [animationStep, setAnimationStep] = useState(0);

  // Auto-animate through states
  useEffect(() => {
    const timer = setInterval(() => {
      setAnimationStep((prev) => {
        const next = (prev + 1) % 4;
        // On step 1, select first workspace
        if (next === 1) setSelectedWorkspace("api-service");
        // On step 3, deselect
        if (next === 3) setSelectedWorkspace(null);
        return next;
      });
    }, 3000);
    return () => clearInterval(timer as unknown as number);
  }, []);

  return (
    <div className="w-full h-full bg-white rounded-lg overflow-hidden flex text-[10px] font-sans border border-[#e4e4e7]">
      {/* Mini Sidebar */}
      <div className="w-[72px] bg-[#fafafa] border-r border-[#e4e4e7] flex flex-col py-3 px-2">
        {/* Logo */}
        <div className="flex items-center justify-center gap-1 mb-4 px-1">
          <div className="w-4 h-4 rounded bg-[#facc15]" />
          <span className="text-[#18181b] font-semibold text-[8px] tracking-tight">unfault</span>
        </div>
        
        {/* Nav Items */}
        <div className="space-y-1">
          <NavItem icon="dashboard" label="Dashboard" active />
          <NavItem icon="chart" label="Usage" />
          <NavItem icon="key" label="API Keys" />
          <NavItem icon="card" label="Billing" />
        </div>
        
        {/* User */}
        <div className="mt-auto pt-2 border-t border-[#e4e4e7]">
          <div className="flex items-center gap-1 px-1">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#facc15] to-[#f59e0b] flex items-center justify-center">
              <span className="text-[6px] font-bold text-black">J</span>
            </div>
            <div className="hidden" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative bg-[#fafafa]">
        {/* Header */}
        <div className="px-3 py-2 border-b border-[#e4e4e7] bg-white">
          <h1 className="text-[#18181b] font-semibold text-[11px]">Dashboard</h1>
        </div>

        {/* Activity Feed */}
        <div className="flex-1 overflow-hidden p-3">
          <div className="bg-white rounded-lg border border-[#e4e4e7] h-full flex flex-col shadow-sm">
            {/* Feed Header */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-[#e4e4e7]">
              <div className="flex items-center gap-1.5">
                <ActivityIcon />
                <span className="text-[#18181b] font-medium">Recent Activity</span>
              </div>
              <RefreshIcon />
            </div>

            {/* Feed Items */}
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              <WorkspaceCard
                name="api-service"
                source="cli"
                time="2 min ago"
                findings={3}
                critical={1}
                trend={{ resolved: 2, new: 1 }}
                isSelected={selectedWorkspace === "api-service"}
                onClick={() => setSelectedWorkspace(selectedWorkspace === "api-service" ? null : "api-service")}
              />
              <WorkspaceCard
                name="web-frontend"
                source="vscode"
                time="15 min ago"
                findings={0}
                critical={0}
                trend={{ resolved: 4, new: 0 }}
                isSelected={selectedWorkspace === "web-frontend"}
                onClick={() => setSelectedWorkspace(selectedWorkspace === "web-frontend" ? null : "web-frontend")}
              />
              <WorkspaceCard
                name="auth-module"
                source="cli"
                time="1 hour ago"
                findings={7}
                critical={2}
                trend={{ resolved: 0, new: 3 }}
                isSelected={selectedWorkspace === "auth-module"}
                onClick={() => setSelectedWorkspace(selectedWorkspace === "auth-module" ? null : "auth-module")}
              />
            </div>
          </div>
        </div>

        {/* Detail Panel (slides in) */}
        <div
          className={`absolute top-0 right-0 h-full w-[200px] bg-white border-l border-[#e4e4e7] shadow-lg transform transition-transform duration-300 ease-out ${
            selectedWorkspace ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {selectedWorkspace && <DetailPanel workspace={selectedWorkspace} />}
        </div>
      </div>
    </div>
  );
}

// Navigation Item
function NavItem({ icon, label, active = false }: { icon: string; label: string; active?: boolean }) {
  return (
    <div
      className={`flex items-center gap-1.5 px-2 py-1.5 rounded text-[8px] ${
        active
          ? "bg-white text-[#18181b] border-l-2 border-[#facc15] shadow-sm"
          : "text-[#71717a] hover:bg-white/50"
      }`}
    >
      <NavIcon type={icon} />
      <span className="truncate">{label}</span>
    </div>
  );
}

function NavIcon({ type }: { type: string }) {
  const className = "w-3 h-3";
  switch (type) {
    case "dashboard":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case "chart":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case "key":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4" />
        </svg>
      );
    case "card":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect width="20" height="14" x="2" y="5" rx="2" />
          <line x1="2" x2="22" y1="10" y2="10" />
        </svg>
      );
    default:
      return null;
  }
}

function ActivityIcon() {
  return (
    <svg className="w-3 h-3 text-[#facc15]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg className="w-2.5 h-2.5 text-[#a1a1aa]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </svg>
  );
}

// Workspace Card
function WorkspaceCard({
  name,
  source,
  time,
  findings,
  critical,
  trend,
  isSelected,
  onClick,
}: {
  name: string;
  source: "cli" | "vscode";
  time: string;
  findings: number;
  critical: number;
  trend: { resolved: number; new: number };
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`p-2 rounded-lg border cursor-pointer transition-all ${
        isSelected
          ? "border-[#facc15] bg-[#fefce8] shadow-sm"
          : "border-[#e4e4e7] hover:border-[#d4d4d8] bg-white hover:shadow-sm"
      }`}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <span className="font-medium text-[#18181b] truncate">{name}</span>
        <span
          className={`px-1 py-0.5 rounded text-[7px] font-medium ${
            source === "cli"
              ? "bg-[#facc15]/20 text-[#a16207]"
              : "bg-[#3b82f6]/10 text-[#2563eb]"
          }`}
        >
          {source === "cli" ? "CLI" : "VSCode"}
        </span>
        <span className="text-[#a1a1aa] ml-auto">{time}</span>
      </div>
      <div className="flex items-center gap-2">
        <span
          className={
            findings === 0
              ? "text-[#16a34a]"
              : critical > 0
              ? "text-[#dc2626]"
              : "text-[#18181b]"
          }
        >
          {findings === 0 ? "0 findings ✓" : `${findings} findings`}
          {critical > 0 && ` · ${critical} critical`}
        </span>
        <div className="flex items-center gap-1 ml-auto">
          {trend.resolved > 0 && (
            <span className="flex items-center gap-0.5 px-1 py-0.5 rounded bg-[#dcfce7] text-[#16a34a] text-[7px]">
              <TrendDownIcon />
              {trend.resolved}
            </span>
          )}
          {trend.new > 0 && (
            <span className="flex items-center gap-0.5 px-1 py-0.5 rounded bg-[#fee2e2] text-[#dc2626] text-[7px]">
              <TrendUpIcon />
              {trend.new}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function TrendUpIcon() {
  return (
    <svg className="w-2 h-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}

function TrendDownIcon() {
  return (
    <svg className="w-2 h-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
      <polyline points="17 18 23 18 23 12" />
    </svg>
  );
}

// Detail Panel
function DetailPanel({ workspace }: { workspace: string }) {
  const data = {
    "api-service": {
      findings: 3,
      autofixes: 2,
      critical: 1,
      high: 1,
      medium: 1,
      low: 0,
      resolved: 2,
      new: 1,
      files: [
        { path: "src/handlers/auth.go", resolved: 1, new: 0 },
        { path: "src/db/queries.go", resolved: 1, new: 1 },
      ],
    },
    "web-frontend": {
      findings: 0,
      autofixes: 0,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      resolved: 4,
      new: 0,
      files: [
        { path: "src/api/client.ts", resolved: 2, new: 0 },
        { path: "src/hooks/useAuth.ts", resolved: 2, new: 0 },
      ],
    },
    "auth-module": {
      findings: 7,
      autofixes: 5,
      critical: 2,
      high: 3,
      medium: 2,
      low: 0,
      resolved: 0,
      new: 3,
      files: [
        { path: "src/jwt/validator.py", resolved: 0, new: 2 },
        { path: "src/oauth/flow.py", resolved: 0, new: 1 },
      ],
    },
  }[workspace] || {
    findings: 0,
    autofixes: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    resolved: 0,
    new: 0,
    files: [],
  };

  return (
    <div className="h-full flex flex-col">
      {/* Panel Header */}
      <div className="px-2 py-2 border-b border-[#e4e4e7] bg-[#fafafa]">
        <h2 className="text-[#18181b] font-medium text-[10px] truncate">{workspace}</h2>
        <p className="text-[#a1a1aa] text-[8px]">Just now</p>
      </div>

      {/* Panel Content */}
      <div className="flex-1 overflow-y-auto p-2 space-y-3">
        {/* Stats Bar */}
        <div className="flex items-center justify-between p-2 bg-[#f4f4f5] rounded">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-0.5 text-[#16a34a] text-[8px]">
              <CheckIcon />
              {data.resolved} fixed
            </span>
            <span className="flex items-center gap-0.5 text-[#dc2626] text-[8px]">
              <PlusIcon />
              {data.new} new
            </span>
          </div>
          <span
            className={`px-1 py-0.5 rounded text-[7px] font-medium ${
              data.resolved > data.new
                ? "bg-[#dcfce7] text-[#16a34a]"
                : data.new > data.resolved
                ? "bg-[#fee2e2] text-[#dc2626]"
                : "bg-[#f4f4f5] text-[#71717a]"
            }`}
          >
            Net: {data.new - data.resolved >= 0 ? "+" : ""}
            {data.new - data.resolved}
          </span>
        </div>

        {/* Severity */}
        <div>
          <h3 className="text-[#71717a] text-[8px] mb-1">By Severity</h3>
          <div className="grid grid-cols-2 gap-1">
            {data.critical > 0 && (
              <SeverityBadge label="Critical" count={data.critical} color="#dc2626" bgColor="#fee2e2" />
            )}
            {data.high > 0 && (
              <SeverityBadge label="High" count={data.high} color="#ea580c" bgColor="#ffedd5" />
            )}
            {data.medium > 0 && (
              <SeverityBadge label="Medium" count={data.medium} color="#ca8a04" bgColor="#fef9c3" />
            )}
            {data.low > 0 && (
              <SeverityBadge label="Low" count={data.low} color="#2563eb" bgColor="#dbeafe" />
            )}
            {data.findings === 0 && (
              <div className="col-span-2 p-2 text-center text-[#16a34a] text-[8px]">
                No findings ✓
              </div>
            )}
          </div>
        </div>

        {/* Files */}
        {data.files.length > 0 && (
          <div>
            <h3 className="text-[#71717a] text-[8px] mb-1">Changed Files</h3>
            <div className="space-y-1">
              {data.files.map((file, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-1.5 rounded bg-[#f4f4f5] hover:bg-[#e4e4e7]"
                >
                  <span className="text-[7px] font-mono text-[#52525b] truncate mr-1">
                    {file.path}
                  </span>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {file.resolved > 0 && (
                      <span className="text-[#16a34a] text-[7px]">-{file.resolved}</span>
                    )}
                    {file.new > 0 && (
                      <span className="text-[#dc2626] text-[7px]">+{file.new}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Auto-fixes */}
        {data.autofixes > 0 && (
          <div className="p-2 bg-[#fefce8] border border-[#fde047] rounded">
            <div className="flex items-center gap-1 text-[#a16207] text-[8px]">
              <ZapIcon />
              {data.autofixes} auto-fixes available
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SeverityBadge({ label, count, color, bgColor }: { label: string; count: number; color: string; bgColor: string }) {
  return (
    <div className="p-1.5 rounded border border-[#e4e4e7] bg-white">
      <span
        className="px-1 py-0.5 rounded text-[6px] font-medium"
        style={{ backgroundColor: bgColor, color }}
      >
        {label}
      </span>
      <span className="block text-[#18181b] font-semibold text-[10px] mt-0.5">{count}</span>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg className="w-2 h-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg className="w-2 h-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function ZapIcon() {
  return (
    <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}