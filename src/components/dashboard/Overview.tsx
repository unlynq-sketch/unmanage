import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowUpRight, ArrowDownRight, DollarSign, Users, Clock } from 'lucide-react';
import { Invoice, Transaction, Client } from '../../types';

interface OverviewProps {
  invoices: Invoice[];
  transactions: Transaction[];
  clients: Client[];
}

export function Overview({ invoices, transactions,  clients }: OverviewProps) {
  const totalRevenue = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
  const activeClientsCount = clients.filter(c => c.status === 'active').length;
  
  const pendingAmount = invoices
    .filter(i => i.status === 'pending' || i.status === 'overdue')
    .reduce((sum, i) => sum + Number(i.amount), 0);
    
  const chartData = useMemo(() => {
    // Generate simple last 6 months data similar to FinanceOverview
    const buckets: { [key: string]: { name: string, revenue: number, sortKey: number } } = {};
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 5);
    startDate.setDate(1);
    startDate.setHours(0,0,0,0);
    
    for (let i = 0; i < 6; i++) {
       const iterDate = new Date(startDate);
       iterDate.setMonth(iterDate.getMonth() + i);
       const key = `${iterDate.getFullYear()}-${iterDate.getMonth()}`;
       const name = iterDate.toLocaleDateString('en-US', { month: 'short' });
       buckets[key] = { name, revenue: 0, sortKey: iterDate.getTime() };
    }
    
    transactions.forEach(t => {
      const d = new Date(t.date);
      if (t.type === 'income' && d.getTime() >= startDate.getTime()) {
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        if (buckets[key]) {
          buckets[key].revenue += Number(t.amount);
        }
      }
    });
    
    return Object.values(buckets).sort((a,b) => a.sortKey - b.sortKey);
  }, [transactions]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-5 flex border border-white/5 bg-white/[0.02]">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-muted mb-2">
              <DollarSign size={14} className="text-[#0ca3e5]" />
              <p className="text-xs font-medium uppercase tracking-wider">Total Revenue</p>
            </div>
            <h3 className="text-2xl font-bold text-white tracking-tight">${totalRevenue.toLocaleString()}</h3>
            <div className="flex items-center gap-1 mt-2 text-[10px] font-medium text-emerald-400">
              <ArrowUpRight size={12} />
              <span>Lifetime earnings</span>
            </div>
          </div>
        </div>
        
        <div className="glass-panel p-5 flex border border-white/5 bg-white/[0.02]">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-muted mb-2">
              <Users size={14} className="text-[#0ca3e5]" />
              <p className="text-xs font-medium uppercase tracking-wider">Active Clients</p>
            </div>
            <h3 className="text-2xl font-bold text-white tracking-tight">{activeClientsCount}</h3>
            <div className="flex items-center gap-1 mt-2 text-[10px] font-medium text-muted">
              <span>Total onboarded projects</span>
            </div>
          </div>
        </div>

        <div className="glass-panel p-5 flex border border-white/5 bg-white/[0.02]">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-muted mb-2">
              <Clock size={14} className={pendingAmount > 0 ? "text-amber-500" : "text-muted"} />
              <p className="text-xs font-medium uppercase tracking-wider">Pending Collection</p>
            </div>
            <h3 className="text-2xl font-bold text-white tracking-tight">${pendingAmount.toLocaleString()}</h3>
            <div className="flex items-center gap-1 mt-2 text-[10px] font-medium text-muted">
              {pendingAmount === 0 ? <span>All invoices paid</span> : <span>Requires follow-up</span>}
            </div>
          </div>
        </div>
      </div>
      
      <div className="glass-panel p-5 border border-white/5 bg-white/[0.02]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Revenue Overview</h3>
        </div>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ca3e5" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#0ca3e5" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#8B95A5'}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#8B95A5'}} tickFormatter={(val) => `$${val}`} />
              <Tooltip 
                contentStyle={{ borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(1,16,23,0.9)', backdropFilter: 'blur(10px)', fontSize: '12px', padding: '8px 12px' }}
                itemStyle={{ fontWeight: 600, color: '#fff' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#0ca3e5" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
