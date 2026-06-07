import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Plus, 
  Calendar, 
  Target, 
  Check, 
  Edit3, 
  Trash2,
  AlertTriangle
} from 'lucide-react';

export default function Dashboard({ 
  transactions, 
  savingsGoal, 
  onSaveGoal, 
  onAddClick, 
  onEditClick, 
  onDeleteClick 
}) {
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(savingsGoal.toString());

  // Get current date stats
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth(); // 0-indexed

  // Format currency helper
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  // Helper to parse dates and check if they belong to the current month & year
  const isCurrentMonth = (dateStr) => {
    const d = new Date(dateStr);
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
  };

  // Calculate stats
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpense;

  const currentMonthIncome = transactions
    .filter(t => t.type === 'income' && isCurrentMonth(t.date))
    .reduce((sum, t) => sum + t.amount, 0);

  const currentMonthExpense = transactions
    .filter(t => t.type === 'expense' && isCurrentMonth(t.date))
    .reduce((sum, t) => sum + t.amount, 0);

  // Goal math
  const goalProgressPercent = savingsGoal > 0 ? (currentMonthExpense / savingsGoal) * 100 : 0;
  
  let progressState = 'normal';
  if (goalProgressPercent >= 90) {
    progressState = 'critical';
  } else if (goalProgressPercent >= 70) {
    progressState = 'warning';
  }

  const handleGoalSubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(goalInput);
    if (!isNaN(val) && val >= 0) {
      onSaveGoal(val);
      setIsEditingGoal(false);
    }
  };

  // Last 5 transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id)
    .slice(0, 5);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="dashboard-layout">
      {/* Metrics Row */}
      <div className="grid-container">
        {/* Net Balance Card */}
        <div className="card">
          <div className="card-header-row">
            <span className="card-title">Net Balance</span>
            <div className="metric-card-icon balance">
              <Wallet size={20} />
            </div>
          </div>
          <div className="metric-value">{formatCurrency(netBalance)}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
            Cumulative total savings
          </div>
        </div>

        {/* Monthly Income Card */}
        <div className="card">
          <div className="card-header-row">
            <span className="card-title">Income ({monthNames[currentMonth]})</span>
            <div className="metric-card-icon income">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="metric-value income">{formatCurrency(currentMonthIncome)}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
            Earnings this calendar month
          </div>
        </div>

        {/* Monthly Expense Card */}
        <div className="card">
          <div className="card-header-row">
            <span className="card-title">Expense ({monthNames[currentMonth]})</span>
            <div className="metric-card-icon expense">
              <TrendingDown size={20} />
            </div>
          </div>
          <div className="metric-value expense">{formatCurrency(currentMonthExpense)}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
            Spendings this calendar month
          </div>
        </div>
      </div>

      {/* Goal & Target Setup Row */}
      <div className="card">
        <div className="budget-progress-section">
          <div className="budget-progress-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Target size={20} className="text-secondary" style={{ color: 'var(--color-text-secondary)' }} />
              <span className="card-title" style={{ margin: 0 }}>Monthly Budget Goal</span>
            </div>
            
            {isEditingGoal ? (
              <form onSubmit={handleGoalSubmit} className="budget-goal-config">
                <input
                  type="number"
                  className="budget-goal-input"
                  min="0"
                  step="100"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  autoFocus
                />
                <button type="submit" className="action-btn edit" style={{ width: '28px', height: '28px' }} title="Save">
                  <Check size={16} />
                </button>
              </form>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
                  {formatCurrency(savingsGoal)}
                </span>
                <button 
                  className="action-btn edit" 
                  onClick={() => {
                    setGoalInput(savingsGoal.toString());
                    setIsEditingGoal(true);
                  }}
                  title="Configure budget goal"
                  style={{ width: '28px', height: '28px' }}
                >
                  <Edit3 size={14} />
                </button>
              </div>
            )}
          </div>

          {savingsGoal > 0 ? (
            <>
              <div className="budget-progress-bar-bg">
                <div 
                  className={`budget-progress-bar-fill ${progressState}`}
                  style={{ width: `${Math.min(goalProgressPercent, 100)}%` }}
                ></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>
                  Spent: {formatCurrency(currentMonthExpense)} ({goalProgressPercent.toFixed(1)}%)
                </span>
                <span style={{ color: 'var(--color-text-muted)' }}>
                  Remaining: {formatCurrency(Math.max(savingsGoal - currentMonthExpense, 0))}
                </span>
              </div>
              
              {progressState === 'critical' && (
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem', 
                  background: 'var(--color-expense-bg)', 
                  color: 'var(--color-expense)', 
                  padding: '0.6rem 0.85rem', 
                  borderRadius: '10px',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  marginTop: '0.25rem'
                }}>
                  <AlertTriangle size={16} />
                  <span>
                    {currentMonthExpense > savingsGoal 
                      ? `Alert: You have exceeded your budget by ${formatCurrency(currentMonthExpense - savingsGoal)}!`
                      : 'Attention: You have spent over 90% of your monthly budget limit!'}
                  </span>
                </div>
              )}
            </>
          ) : (
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
              Configure a monthly budget limit above to visualizes your expense threshold and stay on track.
            </p>
          )}
        </div>
      </div>

      {/* Recent Activity Card */}
      <div className="card">
        <div className="card-header-row">
          <span className="card-title">Recent Transactions</span>
          <button className="btn-primary" onClick={onAddClick}>
            <Plus size={16} /> Add Entry
          </button>
        </div>

        {recentTransactions.length > 0 ? (
          <div className="recent-activity-list">
            {recentTransactions.map((tx) => (
              <div key={tx.id} className="activity-item">
                <div className="activity-details">
                  <div className="activity-category-icon" title={tx.category}>
                    <span style={{ fontSize: '1.1rem' }}>
                      {tx.type === 'income' ? '💰' : '💸'}
                    </span>
                  </div>
                  <div className="activity-info">
                    <span className="activity-desc">{tx.description}</span>
                    <span className="activity-meta">
                      {tx.category} • {new Date(tx.date).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })}
                    </span>
                  </div>
                </div>
                <div className="activity-value-section">
                  <span className={`activity-amount ${tx.type}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </span>
                  <div className="activity-actions">
                    <button 
                      className="action-btn edit" 
                      onClick={() => onEditClick(tx)}
                      title="Edit transaction"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button 
                      className="action-btn delete" 
                      onClick={() => onDeleteClick(tx.id)}
                      title="Delete transaction"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-data-placeholder">
            <Wallet size={48} style={{ color: 'var(--color-text-muted)', strokeWidth: 1.2 }} />
            <p style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>No transactions yet</p>
            <p style={{ fontSize: '0.85rem' }}>Create your first entry by clicking the "Add Entry" button above.</p>
          </div>
        )}
      </div>
    </div>
  );
}
