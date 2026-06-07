import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ReceiptText, 
  BarChart3, 
  PlusCircle, 
  TrendingUp, 
  TrendingDown,
  DollarSign
} from 'lucide-react';
import ThemeToggle from './components/ThemeToggle';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import AnalyticsView from './components/AnalyticsView';
import TransactionForm from './components/TransactionForm';

// Helper to generate dynamic mock data for the current month so the app isn't blank
const getInitialTransactions = () => {
  const stored = localStorage.getItem('azentrix_transactions');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Error parsing stored transactions:', e);
    }
  }

  // Fallback to fresh mock data matching the current month & year
  const now = new Date();
  const year = now.getFullYear();
  const m = now.getMonth() + 1;
  const monthStr = m < 10 ? `0${m}` : `${m}`;
  
  // Previous month helper
  const prevMonth = now.getMonth() === 0 ? 12 : now.getMonth();
  const prevYear = now.getMonth() === 0 ? year - 1 : year;
  const prevMonthStr = prevMonth < 10 ? `0${prevMonth}` : `${prevMonth}`;

  return [
    { id: 1, type: 'income', amount: 5200.00, category: 'Salary', date: `${year}-${monthStr}-01`, description: 'Azentrix Monthly Salary' },
    { id: 2, type: 'expense', amount: 1400.00, category: 'Housing & Rent', date: `${year}-${monthStr}-02`, description: 'Apartment Monthly Rent' },
    { id: 3, type: 'expense', amount: 168.45, category: 'Food & Dining', date: `${year}-${monthStr}-03`, description: 'Whole Foods Grocery Run' },
    { id: 4, type: 'income', amount: 750.00, category: 'Freelance', date: `${year}-${monthStr}-04`, description: 'Consulting Contract Work' },
    { id: 5, type: 'expense', amount: 84.50, category: 'Utilities', date: `${year}-${monthStr}-05`, description: 'Electricity & Water Utilities' },
    { id: 6, type: 'expense', amount: 55.00, category: 'Entertainment', date: `${year}-${monthStr}-06`, description: 'Movie night with dinner' },
    { id: 7, type: 'expense', amount: 120.00, category: 'Shopping', date: `${year}-${monthStr}-07`, description: 'Sleek leather work bag' },
    
    // Historical entries for the previous month (for the bar chart rendering trends)
    { id: 8, type: 'income', amount: 5200.00, category: 'Salary', date: `${prevYear}-${prevMonthStr}-01`, description: 'Azentrix Monthly Salary' },
    { id: 9, type: 'expense', amount: 1400.00, category: 'Housing & Rent', date: `${prevYear}-${prevMonthStr}-02`, description: 'Apartment Monthly Rent' },
    { id: 10, type: 'expense', amount: 245.80, category: 'Food & Dining', date: `${prevYear}-${prevMonthStr}-12`, description: 'Grocery shopping and snacks' },
    { id: 11, type: 'expense', amount: 110.00, category: 'Utilities', date: `${prevYear}-${prevMonthStr}-15`, description: 'Power & Wi-Fi internet bundle' },
    { id: 12, type: 'income', amount: 450.00, category: 'Freelance', date: `${prevYear}-${prevMonthStr}-20`, description: 'Logo branding project' },
    { id: 13, type: 'expense', amount: 95.00, category: 'Healthcare', date: `${prevYear}-${prevMonthStr}-24`, description: 'Dental checkup' }
  ];
};

const getInitialGoal = () => {
  const stored = localStorage.getItem('azentrix_savings_goal');
  return stored ? parseFloat(stored) : 2500; // Default $2500 budget goal
};

export default function App() {
  const [transactions, setTransactions] = useState(getInitialTransactions);
  const [savingsGoal, setSavingsGoal] = useState(getInitialGoal);
  
  // Navigation
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('azentrix_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('azentrix_savings_goal', savingsGoal.toString());
  }, [savingsGoal]);

  // CRUD actions
  const handleSaveTransaction = (txData) => {
    if (txData.id) {
      // Edit mode
      setTransactions(prev => prev.map(t => t.id === txData.id ? { ...t, ...txData } : t));
    } else {
      // Add mode
      const newTx = {
        ...txData,
        id: Date.now()
      };
      setTransactions(prev => [newTx, ...prev]);
    }
    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this transaction entry?');
    if (confirmDelete) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleEditClick = (tx) => {
    setEditingTransaction(tx);
    setIsFormOpen(true);
  };

  const handleAddClick = () => {
    setEditingTransaction(null);
    setIsFormOpen(true);
  };

  return (
    <div className="app-container">
      {/* Navigation & Brand Header */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon">
            <DollarSign size={22} strokeWidth={2.5} />
          </div>
          <span className="logo-text">Azentrix</span>
        </div>

        <div className="header-controls">
          <nav className="nav-tabs">
            <button 
              className={`nav-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={16} /> Dashboard
            </button>
            <button 
              className={`nav-tab-btn ${activeTab === 'transactions' ? 'active' : ''}`}
              onClick={() => setActiveTab('transactions')}
            >
              <ReceiptText size={16} /> History
            </button>
            <button 
              className={`nav-tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
              onClick={() => setActiveTab('analytics')}
            >
              <BarChart3 size={16} /> Analytics
            </button>
          </nav>
          
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content Tabs */}
      <main style={{ animation: 'fadeIn 0.4s ease' }}>
        {activeTab === 'dashboard' && (
          <Dashboard
            transactions={transactions}
            savingsGoal={savingsGoal}
            onSaveGoal={setSavingsGoal}
            onAddClick={handleAddClick}
            onEditClick={handleEditClick}
            onDeleteClick={handleDeleteTransaction}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionList
            transactions={transactions}
            onEditClick={handleEditClick}
            onDeleteClick={handleDeleteTransaction}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            transactions={transactions}
          />
        )}
      </main>

      {/* Add / Edit Dialog Modal */}
      <TransactionForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSaveTransaction}
        editingTransaction={editingTransaction}
      />

      {/* Footer Info */}
      <footer className="app-footer">
        <p>© {new Date().getFullYear()} Azentrix Budget Tracker. Built with React & Vanilla CSS.</p>
        <p style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'var(--color-text-muted)' }}>
          Persisted locally in your browser via localStorage. Responsive, lightweight design.
        </p>
      </footer>
    </div>
  );
}
