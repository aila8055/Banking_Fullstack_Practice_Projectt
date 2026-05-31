import { useMemo } from "react";

function BalanceChart({ activeAccount }) {
  // Process transaction history to calculate balance trajectory
  const chartData = useMemo(() => {
    if (!activeAccount) return [];

    const storageKey = `txs_${activeAccount.id}`;
    const savedTxs = localStorage.getItem(storageKey);
    if (!savedTxs) return [];

    try {
      const txs = JSON.parse(savedTxs);
      
      // Sort chronologically (oldest first)
      const sortedTxs = [...txs].sort((a, b) => new Date(a.date) - new Date(b.date));
      
      // Determine starting balance before all transactions in list
      let currentBal = parseFloat(activeAccount.balance);
      
      // Reverse transactions mathematically to find initial balance
      const balanceTrajectory = [];
      
      // Let's build trajectory forward
      let balanceAccumulator = currentBal;
      // We will trace backwards first to find the initial starting balance
      const txEffects = sortedTxs.map(tx => tx.type === "deposit" ? tx.amount : -tx.amount);
      const totalTxDelta = txEffects.reduce((sum, val) => sum + val, 0);
      
      let runningBalance = currentBal - totalTxDelta;
      
      // Push first base point
      balanceTrajectory.push({
        label: "Start",
        balance: runningBalance,
      });

      sortedTxs.forEach((tx, idx) => {
        runningBalance += (tx.type === "deposit" ? tx.amount : -tx.amount);
        balanceTrajectory.push({
          label: new Date(tx.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
          balance: runningBalance,
        });
      });

      return balanceTrajectory;
    } catch (e) {
      console.error("Error processing chart data:", e);
      return [];
    }
  }, [activeAccount]);

  // SVG dimensions
  const width = 500;
  const height = 180;
  const paddingX = 40;
  const paddingY = 25;

  // Calculate coordinates for SVG
  const points = useMemo(() => {
    if (chartData.length < 2) return [];

    const balances = chartData.map(d => d.balance);
    const minBal = Math.min(...balances) * 0.95; // 5% buffer below
    const maxBal = Math.max(...balances) * 1.05; // 5% buffer above
    const deltaBal = maxBal - minBal === 0 ? 1 : maxBal - minBal;

    return chartData.map((d, index) => {
      const x = paddingX + (index / (chartData.length - 1)) * (width - 2 * paddingX);
      const y = height - paddingY - ((d.balance - minBal) / deltaBal) * (height - 2 * paddingY);
      return { x, y, balance: d.balance, label: d.label };
    });
  }, [chartData]);

  // Construct SVG Path using Bezier curve (smooth line)
  const linePath = useMemo(() => {
    if (points.length < 2) return "";

    return points.reduce((path, p, i, a) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      
      // Control points for smooth bezier curve
      const cpX1 = a[i - 1].x + (p.x - a[i - 1].x) / 2;
      const cpY1 = a[i - 1].y;
      const cpX2 = a[i - 1].x + (p.x - a[i - 1].x) / 2;
      const cpY2 = p.y;
      
      return `${path} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p.x} ${p.y}`;
    }, "");
  }, [points]);

  // Construct fill path underneath line
  const fillPath = useMemo(() => {
    if (points.length < 2) return "";
    const bottomY = height - paddingY;
    return `${linePath} L ${points[points.length - 1].x} ${bottomY} L ${points[0].x} ${bottomY} Z`;
  }, [points, linePath]);

  if (!activeAccount || chartData.length < 2) {
    return (
      <div 
        className="glass-card" 
        style={{ 
          height: "230px", 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center", 
          color: "var(--text-muted)", 
          fontSize: "0.85rem",
          background: "var(--bg-sidebar)",
          border: "1px solid var(--border-color)",
          padding: "24px"
        }}
      >
        <div style={{ textAlign: "center" }}>
          <p style={{ fontWeight: "600" }}>Waiting for more transaction logs...</p>
          <p style={{ fontSize: "0.75rem", marginTop: "4px", maxWidth: "260px" }}>Execute at least 2 simulated transactions to display the financial trajectory.</p>
        </div>
      </div>
    );
  }

  const lastBalance = points[points.length - 1]?.balance || 0;
  const isPositive = lastBalance >= (points[0]?.balance || 0);

  return (
    <div 
      className="glass-card" 
      style={{ 
        padding: "24px", 
        background: "var(--bg-sidebar)", 
        border: "1px solid var(--border-color)",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        height: "244px"
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h3 style={{ fontSize: "0.95rem", fontWeight: "700", color: "var(--text-main)", margin: 0 }}>
            Balance Trajectory
          </h3>
          <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
            History of account wealth progression
          </span>
        </div>
        <div style={{ textAlign: "right" }}>
          <span 
            style={{ 
              fontSize: "0.75rem", 
              padding: "4px 8px", 
              borderRadius: "20px", 
              backgroundColor: isPositive ? "var(--success-glow)" : "var(--danger-glow)", 
              color: isPositive ? "var(--success)" : "var(--danger)",
              fontWeight: "700" 
            }}
          >
            {isPositive ? "↑ Wealth Growth" : "↓ Wealth Decline"}
          </span>
        </div>
      </div>

      {/* SVG Chart Drawing View */}
      <div style={{ width: "100%", overflow: "hidden", position: "relative", flexGrow: 1 }}>
        <svg 
          viewBox={`0 0 ${width} ${height}`} 
          width="100%" 
          height="100%"
          style={{ overflow: "visible" }}
        >
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Draw Grid line separators */}
          <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="var(--border-color)" strokeWidth="1" />
          <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="var(--border-color)" strokeDasharray="3,3" strokeWidth="1" />

          {/* Draw Gradient fill area */}
          <path d={fillPath} fill="url(#chartGradient)" />

          {/* Draw smooth bezier curve line */}
          <path 
            d={linePath} 
            fill="none" 
            stroke="var(--primary)" 
            strokeWidth="3.5" 
            strokeLinecap="round" 
          />

          {/* Dot Markers and Labels */}
          {points.map((p, idx) => (
            <g key={idx}>
              {/* Point Circle Glow */}
              {idx === points.length - 1 && (
                <circle 
                  cx={p.x} 
                  cy={p.y} 
                  r="8" 
                  fill="var(--primary)" 
                  opacity="0.3" 
                  style={{ animation: "pulse-slow 2s infinite ease-in-out" }}
                />
              )}
              {/* Actual Point Circle */}
              <circle 
                cx={p.x} 
                cy={p.y} 
                r="4.5" 
                fill="var(--primary)" 
                stroke="var(--bg-sidebar)" 
                strokeWidth="1.5" 
              />
              {/* Balance dynamic value above dot */}
              <text 
                x={p.x} 
                y={p.y - 10} 
                textAnchor="middle" 
                fill="var(--text-main)" 
                fontSize="8" 
                fontWeight="700"
              >
                ${Math.round(p.balance)}
              </text>
              {/* Date label below axis */}
              <text 
                x={p.x} 
                y={height - 8} 
                textAnchor="middle" 
                fill="var(--text-muted)" 
                fontSize="8.5" 
                fontWeight="600"
              >
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

export default BalanceChart;
