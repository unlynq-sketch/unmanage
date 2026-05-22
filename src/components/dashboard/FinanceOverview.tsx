import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, ArrowUpRight, ArrowDownRight, DollarSign, Wallet, TrendingUp, Filter, Pencil, Trash2, Search, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Transaction, Client } from '../../types';

export function FinanceOverview({ transactions, setTransactions, clients }: { transactions: Transaction[], setTransactions: (txs: Transaction[]) => void, clients: Client[] }) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deletingTx, setDeletingTx] = useState<string | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  
  const [chartRange, setChartRange] = useState('6m');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const chartData = useMemo(() => {
    let startDate = new Date();
    startDate.setHours(0,0,0,0);
    const endDate = new Date();
    endDate.setHours(23,59,59,999);
    
    let groupBy = 'month'; // 'day', 'week', 'month', 'year'
    
    if (chartRange === '7d') {
      startDate.setDate(endDate.getDate() - 6);
      groupBy = 'day';
    } else if (chartRange === '1m') {
      startDate.setMonth(endDate.getMonth() - 1);
      groupBy = 'day';
    } else if (chartRange === '3m') {
      startDate.setMonth(endDate.getMonth() - 2);
      startDate.setDate(1);
      groupBy = 'week';
    } else if (chartRange === '6m') {
      startDate.setMonth(endDate.getMonth() - 5);
      startDate.setDate(1);
      groupBy = 'month';
    } else if (chartRange === '1y') {
      startDate.setFullYear(endDate.getFullYear() - 1);
      startDate.setDate(1);
      groupBy = 'month';
    } else if (chartRange === 'all') {
      if (transactions.length > 0) {
         // Sort to find oldest
        const oldest = transactions.reduce((old, t) => new Date(t.date) < old ? new Date(t.date) : old, new Date());
        startDate = new Date(oldest);
        startDate.setDate(1);
      } else {
        startDate.setMonth(endDate.getMonth() - 11);
        startDate.setDate(1);
      }
      groupBy = 'month';
    } else if (chartRange === 'custom') {
      if (customStartDate) {
        startDate = new Date(customStartDate);
        startDate.setHours(0,0,0,0);
      }
      if (customEndDate) {
        endDate.setTime(new Date(customEndDate).getTime());
        endDate.setHours(23,59,59,999);
      }
      if (customStartDate || customEndDate) {
        const daysDiff = (endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24);
        if (daysDiff <= 31) groupBy = 'day';
        else if (daysDiff <= 120) groupBy = 'week';
        else if (daysDiff <= 365*2) groupBy = 'month';
        else groupBy = 'year';
      }
    }

    const buckets: { [key: string]: { name: string, income: number, expense: number, sortKey: number } } = {};
    const iterDate = new Date(startDate);
    const endTime = endDate.getTime();
    
    // Safety check to prevent infinite loop just in case
    let loops = 0;
    while (iterDate.getTime() <= endTime && loops < 1000) {
      loops++;
      let key = '';
      let name = '';
      if (groupBy === 'day') {
        key = `${iterDate.getFullYear()}-${iterDate.getMonth() + 1}-${iterDate.getDate()}`;
        name = iterDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        buckets[key] = { name, income: 0, expense: 0, sortKey: iterDate.getTime() };
        iterDate.setDate(iterDate.getDate() + 1);
      } else if (groupBy === 'week') {
        const d = new Date(iterDate);
        d.setDate(d.getDate() - d.getDay()); // go to Sunday
        key = `W${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
        name = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (!buckets[key]) buckets[key] = { name, income: 0, expense: 0, sortKey: d.getTime() };
        iterDate.setDate(iterDate.getDate() + 7);
      } else if (groupBy === 'month') {
        key = `${iterDate.getFullYear()}-${iterDate.getMonth()}`;
        name = iterDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        buckets[key] = { name, income: 0, expense: 0, sortKey: iterDate.getTime() };
        iterDate.setMonth(iterDate.getMonth() + 1);
      } else if (groupBy === 'year') {
        key = `${iterDate.getFullYear()}`;
        name = `${iterDate.getFullYear()}`;
        buckets[key] = { name, income: 0, expense: 0, sortKey: iterDate.getTime() };
        iterDate.setFullYear(iterDate.getFullYear() + 1);
      }
    }

    transactions.forEach(t => {
      // parse YYYY-MM-DD manually to avoid timezone shifting
      const parts = t.date.split('-');
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const d = new Date(year, month, day);

        // Ensure date is valid mapping
        if (!isNaN(d.getTime()) && d.getTime() >= startDate.getTime() && d.getTime() <= endDate.getTime()) {
          let key = '';
          if (groupBy === 'day') {
            key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
          } else if (groupBy === 'week') {
            const wd = new Date(d);
            wd.setDate(wd.getDate() - wd.getDay());
            key = `W${wd.getFullYear()}-${wd.getMonth() + 1}-${wd.getDate()}`;
          } else if (groupBy === 'month') {
            key = `${d.getFullYear()}-${d.getMonth()}`;
          } else if (groupBy === 'year') {
            key = `${d.getFullYear()}`;
          }
          
          if (buckets[key]) {
            if (t.type === 'income') {
              buckets[key].income += Number(t.amount);
            } else {
              buckets[key].expense += Number(t.amount);
            }
          }
        }
      }
    });

    return Object.values(buckets).sort((a, b) => a.sortKey - b.sortKey);
  }, [transactions, chartRange, customStartDate, customEndDate]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            clients.find(c => c.id === t.clientId)?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            clients.find(c => c.id === t.clientId)?.company.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === 'all' || t.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [transactions, searchTerm, typeFilter, clients]);

  const calculateTotal = (type: 'income' | 'expense') => {
    return transactions.filter(t => t.type === type).reduce((sum, t) => sum + Number(t.amount || 0), 0);
  };

  const totalIncome = calculateTotal('income');
  const totalExpense = calculateTotal('expense');
  const netProfit = totalIncome - totalExpense;

  const handleAddTransaction = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTx: Transaction = {
      id: editingTx ? editingTx.id : `TX-${Date.now()}`,
      date: formData.get('date') as string,
      description: formData.get('description') as string,
      type: formData.get('type') as 'income' | 'expense',
      amount: Number(formData.get('amount')),
      status: 'completed',
      clientId: formData.get('clientId') as string || undefined,
    };
    if (editingTx) {
      setTransactions(transactions.map(t => t.id === editingTx.id ? newTx : t));
    } else {
      setTransactions([newTx, ...transactions]);
    }
    setEditingTx(null);
    setIsAddModalOpen(false);
  };

  const handleDelete = () => {
    if (deletingTx) {
      setTransactions(transactions.filter(t => t.id !== deletingTx));
      setDeletingTx(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-panel p-5 rounded-xl border border-white/5 bg-white/[0.02]">
          <div className="flex items-center gap-2 text-muted mb-2">
             <DollarSign size={14} className="text-[#0ca3e5]" />
             <p className="text-xs font-medium uppercase tracking-wider">Total Income</p>
          </div>
          <h3 className="text-2xl font-bold text-white tracking-tight">${totalIncome.toLocaleString()}</h3>
          <div className="flex items-center gap-1 mt-2 text-[10px] font-medium text-emerald-400">
             <ArrowUpRight size={12} />
             <span>8.2% from last month</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-white/5 bg-white/[0.02]">
          <div className="flex items-center gap-2 text-muted mb-2">
             <Wallet size={14} className="text-red-400" />
             <p className="text-xs font-medium uppercase tracking-wider">Total Expenses</p>
          </div>
          <h3 className="text-2xl font-bold text-white tracking-tight">${totalExpense.toLocaleString()}</h3>
          <div className="flex items-center gap-1 mt-2 text-[10px] font-medium text-emerald-400">
             <ArrowDownRight size={12} />
             <span>3.1% less than last month</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-white/5 bg-white/[0.02]">
          <div className="flex items-center gap-2 text-muted mb-2">
             <TrendingUp size={14} className={netProfit >= 0 ? "text-emerald-400" : "text-red-400"} />
             <p className="text-xs font-medium uppercase tracking-wider">Net Profit</p>
          </div>
          <h3 className="text-2xl font-bold text-white tracking-tight">${netProfit.toLocaleString()}</h3>
          <div className="flex items-center gap-1 mt-2 text-[10px] font-medium text-emerald-400">
             <ArrowUpRight size={12} />
             <span>Healthy margin</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="glass-panel p-6 rounded-xl border border-white/5 bg-white/[0.02]">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider">REVENUE OVERVIEW</h3>
          <div className="flex flex-wrap items-center gap-3">
            {chartRange === 'custom' && (
               <div className="flex items-center gap-2">
                  <input type="date" value={customStartDate} onChange={e => setCustomStartDate(e.target.value)} className="bg-white/5 border border-white/10 rounded-md px-2 py-1 text-[11px] text-white focus:outline-none w-32" />
                  <span className="text-muted text-xs">to</span>
                  <input type="date" value={customEndDate} onChange={e => setCustomEndDate(e.target.value)} className="bg-white/5 border border-white/10 rounded-md px-2 py-1 text-[11px] text-white focus:outline-none w-32" />
               </div>
            )}
            <select value={chartRange} onChange={e => setChartRange(e.target.value)} className="bg-white/5 border border-white/10 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none">
              <option value="7d" className="bg-[#011017]">Last 7 Days</option>
              <option value="1m" className="bg-[#011017]">Last Month</option>
              <option value="3m" className="bg-[#011017]">Last 3 Months</option>
              <option value="6m" className="bg-[#011017]">Last 6 Months</option>
              <option value="1y" className="bg-[#011017]">Last 1 Year</option>
              <option value="all" className="bg-[#011017]">Lifetime</option>
              <option value="custom" className="bg-[#011017]">Custom</option>
            </select>
          </div>
        </div>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ca3e5" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#0ca3e5" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#8B95A5'}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#8B95A5'}} tickFormatter={(val) => `$${val}`} />
              <Tooltip 
                contentStyle={{ borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(1,16,23,0.9)', backdropFilter: 'blur(10px)', fontSize: '12px', padding: '8px 12px' }}
                itemStyle={{ fontWeight: 600, color: '#fff' }}
              />
              <Area type="monotone" name="Income" dataKey="income" stroke="#0ca3e5" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
              <Area type="monotone" name="Expense" dataKey="expense" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="glass-panel p-6 rounded-xl border border-white/5 bg-white/[0.02] overflow-x-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider shrink-0">Recent Transactions</h3>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto flex-wrap">
            <div className="relative flex-1 sm:min-w-[200px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input 
                type="text" 
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
              />
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto shrink-0">
              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="flex-1 sm:flex-none bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
              >
                <option value="all" className="bg-[#011017]">All types</option>
                <option value="income" className="bg-[#011017]">Income Only</option>
                <option value="expense" className="bg-[#011017]">Expense Only</option>
              </select>
              <button 
                onClick={() => { setEditingTx(null); setIsAddModalOpen(true); }}
                className="flex-1 sm:flex-none bg-[#0ca3e5] text-[#011017] px-4 py-2 rounded-lg text-xs font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Plus size={14} /> Add Transaction
              </button>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr>
                <th className="py-3 px-4 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5">Date</th>
                <th className="py-3 px-4 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5">Description</th>
                <th className="py-3 px-4 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5">Client</th>
                <th className="py-3 px-4 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5">Type</th>
                <th className="py-3 px-4 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5 text-right">Amount</th>
                <th className="py-3 px-4 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTransactions.map((t) => (
                <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-4 text-[13px] text-muted whitespace-nowrap">{t.date}</td>
                  <td className="py-3 px-4 text-[13px] font-medium text-white">{t.description}</td>
                  <td className="py-3 px-4 text-[13px] text-muted">
                    {t.clientId ? clients.find(c => c.id === t.clientId)?.name || '-' : '-'}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      t.type === 'income' ? 'bg-[#0ca3e5]/10 text-[#0ca3e5] border border-[#0ca3e5]/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {t.type}
                    </span>
                  </td>
                  <td className={`py-3 px-4 text-[13px] font-bold text-right ${t.type === 'income' ? 'text-white' : 'text-white'}`}>
                    {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                       <button onClick={() => { setEditingTx(t); setIsAddModalOpen(true); }} className="p-1.5 text-muted hover:text-white hover:bg-white/5 rounded-md transition-colors">
                          <Pencil size={14} />
                       </button>
                       <button onClick={() => setDeletingTx(t.id)} className="p-1.5 text-muted hover:text-red-400 hover:bg-red-400/10 rounded-md transition-colors">
                          <Trash2 size={14} />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-muted">No transactions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isAddModalOpen && createPortal(
        <div className="fixed top-0 left-0 w-full h-full z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#011017] border border-white/10 rounded-xl w-full max-w-md shadow-2xl overflow-hidden mx-auto">
            <div className="flex justify-between items-center p-5 border-b border-white/5">
              <h2 className="text-lg font-bold text-white">{editingTx ? 'Edit Transaction' : 'Record Transaction'}</h2>
              <button onClick={() => { setIsAddModalOpen(false); setEditingTx(null); }} className="text-muted hover:text-white transition-colors">
                <Plus size={20} className="rotate-45" />
              </button>
            </div>
            <form onSubmit={handleAddTransaction} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Description</label>
                <input 
                  autoFocus required name="description"
                  defaultValue={editingTx?.description}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                  placeholder="e.g. Server Hosting"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Amount ($)</label>
                  <input type="number" min="0" step="0.01" required name="amount"
                    defaultValue={editingTx?.amount}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Date</label>
                  <input type="date" required name="date" defaultValue={editingTx?.date || new Date().toISOString().split('T')[0]}
                    style={{ colorScheme: 'dark' }}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors schedule-picker"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Related Client (Optional)</label>
                <select name="clientId" defaultValue={editingTx?.clientId || ""} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors appearance-none">
                  <option value="" className="bg-[#011017]">-- None --</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id} className="bg-[#011017]">{c.name} ({c.company})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Type</label>
                <div className="flex gap-3">
                  <label className="flex-1 cursor-pointer">
                    <input type="radio" name="type" value="income" defaultChecked={!editingTx || editingTx?.type === 'income'} className="peer hidden" />
                    <div className="text-center py-2.5 rounded-lg text-sm font-bold border border-white/10 peer-checked:bg-[#0ca3e5]/15 peer-checked:text-[#0ca3e5] peer-checked:border-[#0ca3e5]/50 text-muted transition-all">Income</div>
                  </label>
                  <label className="flex-1 cursor-pointer">
                    <input type="radio" name="type" value="expense" defaultChecked={editingTx?.type === 'expense'} className="peer hidden" />
                    <div className="text-center py-2.5 rounded-lg text-sm font-bold border border-white/10 peer-checked:bg-red-500/15 peer-checked:text-red-400 peer-checked:border-red-500/50 text-muted transition-all">Expense</div>
                  </label>
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-white/5 mt-6">
                <button type="button" onClick={() => { setIsAddModalOpen(false); setEditingTx(null); }}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-muted hover:text-white hover:bg-white/5 transition-colors"
                >Cancel</button>
                <button type="submit"
                  className="bg-[#0ca3e5] text-[#011017] px-5 py-2 rounded-lg text-sm font-bold hover:brightness-110 transition-all shadow-[0_0_15px_rgba(12,163,229,0.3)]"
                >{editingTx ? 'Update Transaction' : 'Save Transaction'}</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {deletingTx && createPortal(
        <div className="fixed top-0 left-0 w-full h-full z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#011017] border border-white/10 rounded-xl w-full max-w-sm shadow-2xl overflow-hidden mx-auto p-6">
            <h3 className="text-lg font-bold text-white mb-2">Delete Transaction?</h3>
            <p className="text-sm text-muted mb-6">Are you sure you want to delete this transaction? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setDeletingTx(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-muted hover:text-white hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete}
                className="bg-red-500 text-white px-5 py-2 rounded-lg text-sm font-bold hover:brightness-110 transition-all shadow-[0_0_15px_rgba(239,68,68,0.3)]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
