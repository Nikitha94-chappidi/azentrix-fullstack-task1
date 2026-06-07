import React, { useState, useMemo } from 'react';
import { 
  Search, 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  Edit3, 
  Trash2, 
  Download,
  Filter
} from 'lucide-react';

export default function TransactionList({ 
  transactions, 
  onEditClick, 
  onDeleteClick 
}) {
  // Filter States
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('all');

  // Sorting States
  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc'); // 'asc' or 'desc'

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // Currency Formatter
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  // Extract all unique months for filtering
  const uniqueMonths = useMemo(() => {
    const months = transactions.map(t => {
      const d = new Date(t.date);
      const year = d.getFullYear();
      const month = d.getMonth() + 1; // 1-indexed
      const monthStr = month < 10 ? `0${month}` : `${month}`;
      return `${year}-${monthStr}`;
    });
    
    // De-duplicate and sort descending
    return [...new Set(months)].sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  // Extract all unique categories present in current list
  const uniqueCategories = useMemo(() => {
    const categories = transactions
      .filter(t => typeFilter === 'all' || t.type === typeFilter)
      .map(t => t.category);
    return [...new Set(categories)].sort();
  }, [transactions, typeFilter]);

  // Handle Header Sort Click
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
    setCurrentPage(1);
  };

  // Filter & Sort Logic
  const filteredAndSortedTransactions = useMemo(() => {
    let result = [...transactions];

    // 1. Text Search Filter
    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter(t => 
        t.description.toLowerCase().includes(query) || 
        t.category.toLowerCase().includes(query)
      );
    }

    // 2. Type Filter
    if (typeFilter !== 'all') {
      result = result.filter(t => t.type === typeFilter);
    }

    // 3. Category Filter
    if (categoryFilter !== 'all') {
      result = result.filter(t => t.category === categoryFilter);
    }

    // 4. Month/Year Filter
    if (monthFilter !== 'all') {
      result = result.filter(t => {
        const d = new Date(t.date);
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        const formattedMonth = `${y}-${m < 10 ? `0${m}` : m}`;
        return formattedMonth === monthFilter;
      });
    }

    // 5. Sorting
    result.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      // Format dates or strings for comparison
      if (sortField === 'date') {
        valA = new Date(a.date).getTime();
        valB = new Date(b.date).getTime();
      } else if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return b.id - a.id; // secondary fallback: ID order
    });

    return result;
  }, [transactions, search, typeFilter, categoryFilter, monthFilter, sortField, sortDirection]);

  // Reset category filter if it's no longer available for a changed type filter
  React.useEffect(() => {
    setCategoryFilter('all');
    setCurrentPage(1);
  }, [typeFilter]);

  // Reset pagination if search/filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [search, monthFilter]);

  // Pagination bounds
  const totalItems = filteredAndSortedTransactions.length;
  const totalPages = Math.ceil(totalItems / rowsPerPage) || 1;
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalItems);
  
  const paginatedTransactions = useMemo(() => {
    return filteredAndSortedTransactions.slice(startIndex, endIndex);
  }, [filteredAndSortedTransactions, startIndex, endIndex]);

  // CSV Export Helper
  const exportToCSV = () => {
    if (transactions.length === 0) return;

    // Header row
    const headers = ['Date', 'Type', 'Category', 'Description', 'Amount'];
    
    // Map rows
    const rows = transactions.map(t => [
      t.date,
      t.type,
      `"${t.category.replace(/"/g, '""')}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      t.amount
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    
    // Download logic
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Azentrix_Budget_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getSortIcon = (field) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  const formatMonthName = (monthStr) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(year, parseInt(month) - 1, 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="dashboard-layout">
      {/* Filtering Header Panel */}
      <div className="filter-bar-card">
        <div className="search-filter-row">
          {/* Text Search */}
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              className="form-input"
              style={{ width: '100%', paddingLeft: '2.5rem' }}
              placeholder="Search description or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search 
              size={18} 
              style={{ 
                position: 'absolute', 
                left: '0.85rem', 
                top: '50%', 
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)' 
              }} 
            />
          </div>

          {/* Type Filter */}
          <select 
            className="form-select" 
            value={typeFilter} 
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          {/* Category Filter */}
          <select 
            className="form-select" 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {uniqueCategories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Date Month Filter */}
          <select 
            className="form-select" 
            value={monthFilter} 
            onChange={(e) => setMonthFilter(e.target.value)}
          >
            <option value="all">All Months</option>
            {uniqueMonths.map(m => (
              <option key={m} value={m}>{formatMonthName(m)}</option>
            ))}
          </select>
        </div>

        {/* CSV Action & Totals Summary */}
        <div className="export-row">
          <span className="filter-count-badge">
            Showing {totalItems === 0 ? '0' : `${startIndex + 1} - ${endIndex}`} of {totalItems} entries
          </span>
          
          <button 
            className="btn-secondary" 
            onClick={exportToCSV}
            disabled={transactions.length === 0}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            title="Download CSV file for spreadsheets"
          >
            <Download size={14} /> Export to CSV
          </button>
        </div>
      </div>

      {/* Main Table View */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {paginatedTransactions.length > 0 ? (
          <>
            <div className="table-wrapper">
              <table className="transaction-table">
                <thead>
                  <tr>
                    <th 
                      className="sortable" 
                      onClick={() => handleSort('date')}
                    >
                      <div className="th-content">
                        Date {getSortIcon('date')}
                      </div>
                    </th>
                    <th 
                      className="sortable" 
                      onClick={() => handleSort('type')}
                    >
                      <div className="th-content">
                        Type {getSortIcon('type')}
                      </div>
                    </th>
                    <th 
                      className="sortable" 
                      onClick={() => handleSort('category')}
                    >
                      <div className="th-content">
                        Category {getSortIcon('category')}
                      </div>
                    </th>
                    <th 
                      className="sortable" 
                      onClick={() => handleSort('description')}
                    >
                      <div className="th-content">
                        Description {getSortIcon('description')}
                      </div>
                    </th>
                    <th 
                      className="sortable" 
                      onClick={() => handleSort('amount')}
                      style={{ textAlign: 'right' }}
                    >
                      <div className="th-content" style={{ justifyContent: 'flex-end' }}>
                        Amount {getSortIcon('amount')}
                      </div>
                    </th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td data-label="Date">
                        {new Date(tx.date).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </td>
                      <td data-label="Type">
                        <span className={`status-pill ${tx.type}`}>
                          {tx.type}
                        </span>
                      </td>
                      <td data-label="Category" style={{ fontWeight: 500 }}>
                        {tx.category}
                      </td>
                      <td data-label="Description" style={{ color: 'var(--color-text-primary)' }}>
                        {tx.description}
                      </td>
                      <td data-label="Amount" style={{ 
                        textAlign: 'right', 
                        fontWeight: 700, 
                        fontFamily: 'var(--font-heading)' 
                      }} className={tx.type}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </td>
                      <td className="cell-actions">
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="pagination-container" style={{ padding: '1rem 1.5rem' }}>
                <span className="pagination-info">
                  Page {currentPage} of {totalPages}
                </span>
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <button 
                    className="pagination-btn"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    aria-label="Previous Page"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button 
                    className="pagination-btn"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    aria-label="Next Page"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="no-data-placeholder">
            <Filter size={48} style={{ color: 'var(--color-text-muted)', strokeWidth: 1.2 }} />
            <p style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>No matching results</p>
            <p style={{ fontSize: '0.85rem' }}>Try clearing search inputs or adjusting type filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
