import React, { useState, useMemo } from 'react';
import { PieChart as PieIcon, BarChart2, TrendingUp, HelpCircle } from 'lucide-react';

const CATEGORY_COLORS = {
  // Expense Colors
  'Food & Dining': 'hsl(12, 85%, 60%)',      // Coral/Orange-red
  'Housing & Rent': 'hsl(215, 75%, 55%)',     // Blue
  'Utilities': 'hsl(180, 70%, 45%)',          // Teal
  'Transportation': 'hsl(42, 90%, 55%)',       // Gold/Yellow
  'Entertainment': 'hsl(280, 75%, 60%)',      // Violet
  'Healthcare': 'hsl(150, 75%, 45%)',         // Emerald
  'Shopping': 'hsl(325, 80%, 60%)',           // Pink/Rose
  'Education': 'hsl(250, 60%, 65%)',          // Lavender
  'Other': 'hsl(220, 15%, 50%)',              // Slate/Gray
  
  // Income Colors
  'Salary': 'hsl(145, 80%, 42%)',
  'Business': 'hsl(160, 85%, 38%)',
  'Investments': 'hsl(185, 80%, 40%)',
  'Freelance': 'hsl(205, 80%, 45%)',
  'Gifts': 'hsl(260, 75%, 62%)'
};

const DEFAULT_COLOR = 'hsl(220, 15%, 55%)';

export default function AnalyticsView({ transactions }) {
  const [hoveredSlice, setHoveredSlice] = useState(null);
  const [hoveredBar, setHoveredBar] = useState(null);

  // Format currency helper
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  // Group Expenses by Category
  const expenseStats = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const total = expenses.reduce((sum, t) => sum + t.amount, 0);
    
    const groups = {};
    expenses.forEach(t => {
      groups[t.category] = (groups[t.category] || 0) + t.amount;
    });

    const list = Object.keys(groups).map(category => ({
      name: category,
      value: groups[category],
      percentage: total > 0 ? (groups[category] / total) * 100 : 0,
      color: CATEGORY_COLORS[category] || DEFAULT_COLOR
    }));

    // Sort by value descending
    return {
      list: list.sort((a, b) => b.value - a.value),
      total
    };
  }, [transactions]);

  // Group transactions for Bar Chart (Last 6 Months)
  const monthlyTrends = useMemo(() => {
    const today = new Date();
    const months = [];
    
    // Generate last 6 months list
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      months.push({
        label: d.toLocaleDateString('en-US', { month: 'short' }),
        year: d.getFullYear(),
        month: d.getMonth(),
        income: 0,
        expense: 0
      });
    }

    // Accumulate transactions
    transactions.forEach(t => {
      const txDate = new Date(t.date);
      const txYear = txDate.getFullYear();
      const txMonth = txDate.getMonth();

      const matchedMonth = months.find(m => m.year === txYear && m.month === txMonth);
      if (matchedMonth) {
        if (t.type === 'income') {
          matchedMonth.income += t.amount;
        } else {
          matchedMonth.expense += t.amount;
        }
      }
    });

    // Find max value to scale Y-axis
    const maxVal = Math.max(...months.map(m => Math.max(m.income, m.expense)), 500);

    return {
      months,
      maxVal
    };
  }, [transactions]);

  // SVG Donut Chart Math Helper
  const donutSlices = useMemo(() => {
    let accumulatedAngle = -90; // Start at top center (12 o'clock)
    
    return expenseStats.list.map(slice => {
      const angle = (slice.percentage / 100) * 360;
      const startAngle = accumulatedAngle;
      const endAngle = accumulatedAngle + angle;
      accumulatedAngle = endAngle;

      // Convert angles to polar coordinates for SVG path
      // cx = 100, cy = 100, radius = 70
      const cx = 100;
      const cy = 100;
      const r = 70;

      const rad = (degree) => (degree * Math.PI) / 180;
      
      const x1 = cx + r * Math.cos(rad(startAngle));
      const y1 = cy + r * Math.sin(rad(startAngle));
      const x2 = cx + r * Math.cos(rad(endAngle));
      const y2 = cy + r * Math.sin(rad(endAngle));

      const largeArcFlag = angle > 180 ? 1 : 0;

      // Draw path: Move to center, draw line to start point, draw arc to end point, line back to center
      // A rx ry x-axis-rotation large-arc-flag sweep-flag x y
      const pathData = `
        M ${cx} ${cy}
        L ${x1} ${y1}
        A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2}
        Z
      `;

      return {
        ...slice,
        pathData,
        centerAngle: startAngle + angle / 2
      };
    });
  }, [expenseStats]);

  // Overall Financial Statistics Summary
  const totals = useMemo(() => {
    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    return {
      income,
      expense,
      savings: income - expense,
      savingsRate: income > 0 ? ((income - expense) / income) * 100 : 0
    };
  }, [transactions]);

  return (
    <div className="dashboard-layout">
      {/* Mini Stats Bar */}
      <div className="analytics-summary-bar">
        <div className="mini-stats-card">
          <span className="mini-stats-title">All-Time Income</span>
          <div className="mini-stats-value" style={{ color: 'var(--color-income)' }}>
            {formatCurrency(totals.income)}
          </div>
        </div>
        <div className="mini-stats-card">
          <span className="mini-stats-title">All-Time Expenses</span>
          <div className="mini-stats-value" style={{ color: 'var(--color-expense)' }}>
            {formatCurrency(totals.expense)}
          </div>
        </div>
        <div className="mini-stats-card">
          <span className="mini-stats-title">Savings Rate</span>
          <div className="mini-stats-value" style={{ color: totals.savings >= 0 ? 'var(--color-income)' : 'var(--color-expense)' }}>
            {totals.savingsRate.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Charts Display Grid */}
      <div className="charts-grid">
        {/* Donut Expense Breakdowns */}
        <div className="card" style={{ position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PieIcon size={18} className="text-secondary" style={{ color: 'var(--color-text-secondary)' }} />
            <span className="card-title" style={{ margin: 0 }}>Expense Breakdown</span>
          </div>

          {expenseStats.total > 0 ? (
            <>
              <div className="chart-container">
                <svg viewBox="0 0 200 200" className="chart-svg">
                  <g>
                    {donutSlices.map((slice, idx) => (
                      <path
                        key={idx}
                        d={slice.pathData}
                        fill={slice.color}
                        className="chart-pie-slice"
                        onMouseEnter={() => setHoveredSlice(slice)}
                        onMouseLeave={() => setHoveredSlice(null)}
                      />
                    ))}
                    {/* Inner Donut Mask (Hollow Core) */}
                    <circle cx="100" cy="100" r="45" fill="var(--color-bg-card)" />
                    
                    {/* Dynamic Text in Center */}
                    <text 
                      x="100" 
                      y="95" 
                      textAnchor="middle" 
                      style={{ 
                        fontSize: '7px', 
                        fill: 'var(--color-text-secondary)',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}
                    >
                      {hoveredSlice ? hoveredSlice.name : 'Total Expenses'}
                    </text>
                    <text 
                      x="100" 
                      y="112" 
                      textAnchor="middle" 
                      style={{ 
                        fontSize: '11px', 
                        fill: 'var(--color-text-primary)',
                        fontFamily: 'var(--font-heading)',
                        fontWeight: 800
                      }}
                    >
                      {hoveredSlice 
                        ? formatCurrency(hoveredSlice.value) 
                        : formatCurrency(expenseStats.total)}
                    </text>
                  </g>
                </svg>
              </div>

              {/* Legend Grid */}
              <div className="chart-legend-grid">
                {expenseStats.list.map((slice, idx) => (
                  <div 
                    key={idx} 
                    className="legend-item"
                    onMouseEnter={() => setHoveredSlice(slice)}
                    onMouseLeave={() => setHoveredSlice(null)}
                    style={{ 
                      opacity: hoveredSlice && hoveredSlice.name !== slice.name ? 0.4 : 1,
                      transition: 'opacity 0.2s ease',
                      cursor: 'pointer'
                    }}
                  >
                    <div className="legend-color-dot" style={{ backgroundColor: slice.color }}></div>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {slice.name}
                    </span>
                    <span className="legend-value">{slice.percentage.toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="no-data-placeholder" style={{ minHeight: '260px' }}>
              <HelpCircle size={40} style={{ color: 'var(--color-text-muted)', strokeWidth: 1.2 }} />
              <p style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>No expenses recorded</p>
              <p style={{ fontSize: '0.85rem', textAlign: 'center' }}>
                Add expense transactions in the Dashboard or History tab to see your category insights.
              </p>
            </div>
          )}
        </div>

        {/* 6-Month Income vs Expense Bar Chart */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart2 size={18} className="text-secondary" style={{ color: 'var(--color-text-secondary)' }} />
            <span className="card-title" style={{ margin: 0 }}>Monthly Cashflow (Last 6 Months)</span>
          </div>

          <div className="chart-container" style={{ height: '300px' }}>
            <svg viewBox="0 0 400 220" className="chart-svg" style={{ padding: '10px 10px 20px 30px' }}>
              {/* Y-Axis Gridlines & labels */}
              {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                const val = monthlyTrends.maxVal * pct;
                const y = 180 - pct * 150;
                return (
                  <g key={idx}>
                    <line 
                      x1="0" 
                      y1={y} 
                      x2="360" 
                      y2={y} 
                      stroke="var(--color-border)" 
                      strokeWidth="1" 
                      strokeDasharray="4,4" 
                    />
                    <text 
                      x="-8" 
                      y={y + 3} 
                      textAnchor="end" 
                      style={{ fontSize: '7px', fill: 'var(--color-text-muted)', fontWeight: 500 }}
                    >
                      {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val.toFixed(0)}
                    </text>
                  </g>
                );
              })}

              {/* Draw Columns for each month */}
              {monthlyTrends.months.map((m, idx) => {
                const groupWidth = 60;
                const spacing = 15;
                const xStart = idx * groupWidth + spacing;

                const incomeHeight = (m.income / monthlyTrends.maxVal) * 150;
                const expenseHeight = (m.expense / monthlyTrends.maxVal) * 150;

                const barWidth = 14;
                const gap = 2;

                const incomeX = xStart;
                const expenseX = xStart + barWidth + gap;

                const incomeY = 180 - incomeHeight;
                const expenseY = 180 - expenseHeight;

                return (
                  <g key={idx}>
                    {/* Income Bar (Green Gradient / Color) */}
                    <rect
                      x={incomeX}
                      y={incomeY}
                      width={barWidth}
                      height={Math.max(incomeHeight, 2)}
                      rx="3"
                      fill="var(--color-income)"
                      opacity={hoveredBar && hoveredBar.type !== 'income' ? 0.4 : 1}
                      className="chart-bar-rect"
                      onMouseEnter={() => setHoveredBar({ label: m.label, type: 'income', value: m.income })}
                      onMouseLeave={() => setHoveredBar(null)}
                    />

                    {/* Expense Bar (Rose Color) */}
                    <rect
                      x={expenseX}
                      y={expenseY}
                      width={barWidth}
                      height={Math.max(expenseHeight, 2)}
                      rx="3"
                      fill="var(--color-expense)"
                      opacity={hoveredBar && hoveredBar.type !== 'expense' ? 0.4 : 1}
                      className="chart-bar-rect"
                      onMouseEnter={() => setHoveredBar({ label: m.label, type: 'expense', value: m.expense })}
                      onMouseLeave={() => setHoveredBar(null)}
                    />

                    {/* X-Axis Month label */}
                    <text
                      x={xStart + barWidth + gap / 2}
                      y="198"
                      textAnchor="middle"
                      style={{ 
                        fontSize: '8px', 
                        fill: 'var(--color-text-secondary)', 
                        fontWeight: 600,
                        fontFamily: 'var(--font-heading)'
                      }}
                    >
                      {m.label}
                    </text>
                  </g>
                );
              })}

              {/* X-Axis line */}
              <line x1="0" y1="180" x2="360" y2="180" stroke="var(--color-border)" strokeWidth="1.5" />
            </svg>

            {/* Custom Interactive Tooltip */}
            {hoveredBar && (
              <div 
                className="chart-tooltip" 
                style={{ 
                  bottom: '70px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                }}
              >
                <span style={{ fontWeight: 700, textTransform: 'capitalize' }}>
                  {hoveredBar.type} ({hoveredBar.label})
                </span>
                <span style={{ color: hoveredBar.type === 'income' ? 'var(--color-income)' : 'var(--color-expense)', fontWeight: 700 }}>
                  {formatCurrency(hoveredBar.value)}
                </span>
              </div>
            )}
          </div>

          {/* Simple Bar Chart Legend */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '0.5rem', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: 'var(--color-income)' }}></div>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>Income</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: 'var(--color-expense)' }}></div>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>Expense</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
