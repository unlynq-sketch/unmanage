import React from 'react';
import { ArrowLeft, Mail, Building, FileText, CheckCircle2, Clock } from 'lucide-react';
import { Client, Invoice } from '../../types';

interface ClientDetailProps {
  clientId: string;
  clients: Client[];
  invoices: Invoice[];
  setInvoices: (invoices: Invoice[]) => void;
  onBack: () => void;
}

export function ClientDetail({ clientId, clients, invoices, setInvoices, onBack }: ClientDetailProps) {
  const client = clients.find(c => c.id === clientId);

  if (!client) {
    return (
      <div className="glass-panel p-8 text-center text-muted">
        Client not found.
      </div>
    );
  }

  const clientInvoices = invoices.filter(i => i.clientId === client.id);

  return (
    <div className="space-y-6">
      {/* Header / Back Button */}
      <div className="flex flex-col gap-1 mb-2">
        <button 
          onClick={onBack}
          className="self-start mb-2 px-2 py-1 rounded-md bg-white/5 hover:bg-white/10 text-[13px] text-muted hover:text-white transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft size={14} /> Back to Clients
        </button>
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold tracking-tight text-white">{client.name}</h2>
            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${
              client.status === 'active' ? 'bg-[#0ca3e5]/10 text-[#0ca3e5] border border-[#0ca3e5]/20' : 'bg-white/5 text-muted'
            }`}>
              {client.status}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1.5 text-[13px] text-muted">
            <span className="flex items-center gap-1.5"><Building size={13} /> {client.company}</span>
            <span>•</span>
            <span className="flex items-center gap-1.5"><Mail size={13} /> {client.email}</span>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-panel p-5 rounded-xl border border-white/5 bg-white/[0.02]">
          <p className="text-xs text-muted font-medium mb-1 uppercase tracking-wider">Expected LTV Revenue</p>
          <p className="text-2xl font-bold text-white">${client.revenue.toLocaleString()}</p>
        </div>
        <div className="glass-panel p-5 rounded-xl border border-white/5 bg-white/[0.02]">
          <p className="text-xs text-muted font-medium mb-1 uppercase tracking-wider">Total Invoices</p>
          <p className="text-2xl font-bold text-white">{clientInvoices.length}</p>
        </div>
        <div className="glass-panel p-5 rounded-xl border border-white/5 bg-white/[0.02]">
          <p className="text-xs text-muted font-medium mb-1 uppercase tracking-wider">Unpaid Invoices</p>
          <p className="text-2xl font-bold text-white">{clientInvoices.filter(i => i.status !== 'paid').length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5">
        {/* Invoices */}
        <div className="glass-panel p-5 rounded-xl border border-white/5 bg-white/[0.02]">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <FileText size={14} className="text-[#0ca3e5]" /> 
              Recent Invoices
            </h3>
          </div>
          
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr>
                  <th className="py-3 px-3 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5">Invoice</th>
                  <th className="py-3 px-3 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5">Date</th>
                  <th className="py-3 px-3 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5">Amount</th>
                  <th className="py-3 px-3 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {clientInvoices.length > 0 ? clientInvoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-3 text-[13px] font-medium text-white">{invoice.id}</td>
                    <td className="py-3 px-3 text-[13px] text-muted">{new Date(invoice.date).toLocaleDateString()}</td>
                    <td className="py-3 px-3 text-[13px] font-bold text-white">${invoice.amount.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-[4px] text-[9px] font-bold uppercase tracking-wider ${
                        invoice.status === 'paid' ? 'text-[#0ca3e5] bg-[#0ca3e5]/10 border border-[#0ca3e5]/20' :
                        invoice.status === 'pending' ? 'text-amber-500 bg-amber-500/10 border border-amber-500/20' :
                        'text-red-400 bg-red-400/10 border border-red-400/20'
                      }`}>
                        {invoice.status === 'paid' && <CheckCircle2 size={10} />}
                        {invoice.status === 'pending' && <Clock size={10} />}
                        {invoice.status}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-[13px] text-muted text-center border border-dashed border-white/10 rounded-xl mt-4">
                      No invoices found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
