import React, { useState, useRef } from 'react';
import { FileText, ExternalLink, Download, Plus, Pencil, Trash2, X, Eye, Loader2 } from 'lucide-react';
import { Invoice, Client, Transaction, AgencyProfile, InvoiceItem } from '../../types';
import { createPortal } from 'react-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface InvoicesListProps {
  invoices: Invoice[];
  setInvoices: (invoices: Invoice[]) => void;
  clients: Client[];
  transactions: Transaction[];
  setTransactions: (t: Transaction[]) => void;
  agencyProfile: AgencyProfile;
}

export function InvoicesList({ invoices, setInvoices, clients, transactions, setTransactions, agencyProfile }: InvoicesListProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingInv, setEditingInv] = useState<Invoice | null>(null);
  
  const [invoiceToDelete, setInvoiceToDelete] = useState<string | null>(null);
  const [invoiceToView, setInvoiceToView] = useState<Invoice | null>(null);
  
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([{ id: '1', description: '', amount: 0 }]);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handleStatusChange = (id: string, newStatus: 'paid' | 'pending' | 'overdue') => {
    const invoice = invoices.find(i => i.id === id);
    if (!invoice) return;
    if (invoice.status === newStatus) return;

    const updatedInvoices = invoices.map(i => i.id === id ? { ...i, status: newStatus } : i);
    setInvoices(updatedInvoices);

    const wasAlreadyPaid = invoice.status === 'paid';
    
    if (newStatus === 'paid') {
      if (!wasAlreadyPaid) {
        const newTx: Transaction = {
          id: `tx-${Date.now()}`,
          date: invoice.date,
          description: `Invoice Payment: ${id}`,
          type: 'income',
          amount: invoice.amount,
          status: 'completed',
          clientId: invoice.clientId
        };
        setTransactions([newTx, ...transactions]);
      }
    } else {
      if (wasAlreadyPaid) {
        setTransactions(transactions.filter(t => t.description !== `Invoice Payment: ${id}`));
      }
    }
  };

  const confirmDelete = () => {
    if (invoiceToDelete) {
      setInvoices(invoices.filter(i => i.id !== invoiceToDelete));
      // Delete the corresponding auto-created transaction, if any
      setTransactions(transactions.filter(t => t.description !== `Invoice Payment: ${invoiceToDelete}`));
      setInvoiceToDelete(null);
    }
  };

  const handleSaveInvoice = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const clientId = formData.get('clientId') as string;
    const date = formData.get('date') as string;
    const status = formData.get('status') as 'paid' | 'pending' | 'overdue';

    if (!clientId) {
      alert("Please select a client.");
      return;
    }
    
    // Validate items
    if (invoiceItems.length === 0 || invoiceItems.some(i => !i.description.trim())) {
      alert("Please provide at least one valid line item with a description.");
      return;
    }
    
    const amount = invoiceItems.reduce((sum, item) => sum + Number(item.amount), 0);

    let updatedInvoices;
    let currentInvoiceId = editingInv?.id;

    if (editingInv) {
      updatedInvoices = invoices.map(i => i.id === editingInv.id ? { ...i, clientId, amount, date, status, items: invoiceItems } : i);
    } else {
      currentInvoiceId = 'INV-' + Math.floor(Math.random() * 10000);
      updatedInvoices = [{ id: currentInvoiceId, clientId, amount, date, status, items: invoiceItems }, ...invoices];
    }

    // Auto-create, update or remove transaction based on status
    const wasAlreadyPaid = editingInv?.status === 'paid';
    
    if (status === 'paid') {
      if (!wasAlreadyPaid) {
        // Create new transaction
        const newTx: Transaction = {
          id: `tx-${Date.now()}`,
          date: date,
          description: `Invoice Payment: ${currentInvoiceId}`,
          type: 'income',
          amount: amount,
          status: 'completed',
          clientId: clientId
        };
        setTransactions([newTx, ...transactions]);
      } else {
        // Update existing transaction just in case amount/date changed
        setTransactions(transactions.map(t => 
          t.description === `Invoice Payment: ${currentInvoiceId}` 
            ? { ...t, amount, date, clientId } 
            : t
        ));
      }
    } else {
      if (wasAlreadyPaid) {
        // Remove the transaction since it's no longer paid
        setTransactions(transactions.filter(t => t.description !== `Invoice Payment: ${currentInvoiceId}`));
      }
    }

    setInvoices(updatedInvoices);
    setIsAddModalOpen(false);
    setEditingInv(null);
  };

  const getClientName = (clientId: string) => {
    const c = clients.find(c => c.id === clientId);
    return c ? (c.company || c.name) : 'Unknown Client';
  };
  
  const getClientDetails = (clientId: string) => {
    return clients.find(c => c.id === clientId);
  };

  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = async () => {
    if (!printRef.current || !invoiceToView) return;
    
    setIsGeneratingPdf(true);
    
    try {
      const element = printRef.current;
      const canvas = await html2canvas(element, { 
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Invoice_${invoiceToView.id}.pdf`);
      
      // In the AI Studio preview environment, iframe attributes block file downloads
      if (window !== window.top) {
        setTimeout(() => {
          alert("Note: If the PDF did not begin downloading automatically, it is because downloads are disabled inside this preview window.\n\nPlease click the 'Open in New Tab' icon (↗) at the top right of the screen to open the app in a full tab, then try your download again!");
        }, 500);
      }
      
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      alert("There was an error generating the PDF. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const openAddModal = () => {
    setEditingInv(null);
    setInvoiceItems([{ id: '1', description: '', amount: 0 }]);
    setIsAddModalOpen(true);
  };
  
  const openEditModal = (invoice: Invoice) => {
    setEditingInv(invoice);
    if (invoice.items && invoice.items.length > 0) {
      setInvoiceItems([...invoice.items]);
    } else {
      setInvoiceItems([{ id: '1', description: 'Professional Services & Consulting', amount: invoice.amount }]);
    }
    setIsAddModalOpen(true);
  };

  const handleAddItem = () => {
    setInvoiceItems([...invoiceItems, { id: Math.random().toString(), description: '', amount: 0 }]);
  };

  const handleRemoveItem = (id: string) => {
    setInvoiceItems(invoiceItems.filter(i => i.id !== id));
  };

  const handeItemChange = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setInvoiceItems(invoiceItems.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  return (
    <div className="glass-panel overflow-hidden flex flex-col">
      <div className="p-4 sm:p-8 border-b border-glass-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h3 className="font-semibold text-sm uppercase tracking-wider text-white">Recent Invoices</h3>
        <button 
          onClick={openAddModal}
          className="w-full sm:w-auto bg-[#0ca3e5] text-[#011017] px-4 py-2 rounded-lg text-[13px] font-bold hover:brightness-110 transition-all shadow-[0_0_15px_rgba(12,163,229,0.3)] whitespace-nowrap flex items-center justify-center gap-2"
        >
          <Plus size={14} /> Create Invoice
        </button>
      </div>

      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr>
              <th className="py-4 px-6 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5">Invoice</th>
              <th className="py-4 px-6 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5">Client</th>
              <th className="py-4 px-6 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5">Amount</th>
              <th className="py-4 px-6 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5">Issue Date</th>
              <th className="py-4 px-6 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5">Status</th>
              <th className="py-4 px-6 text-[10px] font-semibold text-muted uppercase tracking-wider border-b border-white/5 w-24 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-white/[0.02] transition-colors group">
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3 text-sm font-semibold text-white">
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-muted group-hover:text-white group-hover:border-[#0ca3e5]/30 transition-all">
                      <FileText size={14} />
                    </div>
                    {invoice.id}
                  </div>
                </td>
                <td className="py-4 px-6 text-sm font-medium text-gray-300">
                  {getClientName(invoice.clientId)}
                </td>
                <td className="py-4 px-6 font-semibold text-white">
                  ${invoice.amount.toLocaleString()}
                </td>
                <td className="py-4 px-6 text-muted text-[11px] font-medium tracking-wide">
                  {new Date(invoice.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}
                </td>
                <td className="py-4 px-6">
                  <div className="relative inline-block group/status">
                    <select
                      value={invoice.status}
                      onChange={(e) => handleStatusChange(invoice.id, e.target.value as 'paid' | 'pending' | 'overdue')}
                      className={`appearance-none outline-none cursor-pointer pr-6 pl-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                        invoice.status === 'paid' ? 'bg-[#0ca3e5]/10 text-[#0ca3e5] border-[#0ca3e5]/20 hover:bg-[#0ca3e5]/20' :
                        invoice.status === 'pending' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/20' : 
                        'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20'
                      }`}
                    >
                      <option value="paid" className="bg-[#011017] text-[#0ca3e5]">PAID</option>
                      <option value="pending" className="bg-[#011017] text-amber-500">PENDING</option>
                      <option value="overdue" className="bg-[#011017] text-red-400">OVERDUE</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1.5 opacity-40 group-hover/status:opacity-100 transition-opacity">
                      <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd"></path></svg>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity print:hidden">
                    <button 
                      onClick={() => setInvoiceToView(invoice)}
                      className="p-1.5 text-muted hover:text-[#0ca3e5] hover:bg-[#0ca3e5]/10 rounded-md transition-colors" 
                      title="View Invoice"
                    >
                      <Eye size={14} />
                    </button>
                    <button 
                      onClick={() => openEditModal(invoice)}
                      className="p-1.5 text-muted hover:text-white hover:bg-white/10 rounded-md transition-colors" 
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button 
                      onClick={() => setInvoiceToDelete(invoice.id)}
                      className="p-1.5 text-muted hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors" 
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted text-sm border-b border-white/5">
                  No invoices found. Create one to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isAddModalOpen && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:hidden">
          <div className="bg-[#011017] border border-white/10 rounded-xl w-full max-w-md shadow-2xl overflow-hidden mx-auto max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-white/10 flex justify-between items-center shrink-0">
              <h3 className="text-lg font-bold text-white tracking-tight">
                {editingInv ? 'Edit Invoice' : 'Create Invoice'}
              </h3>
              <button onClick={() => { setIsAddModalOpen(false); setEditingInv(null); }} className="text-muted hover:text-white transition-colors bg-white/5 hover:bg-white/10 p-1.5 rounded-lg">
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleSaveInvoice} className="p-5 space-y-4 overflow-y-auto w-full">
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Client</label>
                <select name="clientId" defaultValue={editingInv?.clientId || ''} required className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors">
                  <option value="" disabled className="bg-[#011017]">Select a client...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id} className="bg-[#011017]">{c.company || c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-2">Line Items (Description & Amount)</label>
                <div className="space-y-3">
                  {invoiceItems.map((item, index) => (
                    <div key={item.id} className="flex gap-2 items-start">
                      <input 
                        type="text" 
                        placeholder="E.g., Web Development" 
                        required 
                        value={item.description}
                        onChange={(e) => handeItemChange(item.id, 'description', e.target.value)}
                        className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                      />
                      <input 
                        type="number" 
                        placeholder="Amount" 
                        required 
                        min="0" 
                        step="0.01" 
                        value={item.amount || ''}
                        onChange={(e) => handeItemChange(item.id, 'amount', Number(e.target.value))}
                        className="w-28 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                      />
                      {invoiceItems.length > 1 && (
                        <button 
                          type="button" 
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button 
                    type="button" 
                    onClick={handleAddItem}
                    className="text-xs font-medium text-[#0ca3e5] hover:text-white transition-colors flex items-center gap-1 mt-2 inline-block px-2 py-1 rounded bg-[#0ca3e5]/10 hover:bg-[#0ca3e5]/20"
                  >
                    <Plus size={12} /> Add another item
                  </button>
                  <div className="pt-2 flex justify-end items-center gap-2 text-sm font-bold border-t border-white/5">
                    <span className="text-muted">Total:</span>
                    <span className="text-white">${invoiceItems.reduce((s, i) => s + Number(i.amount), 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Issue Date</label>
                <input type="date" required name="date" defaultValue={editingInv?.date || new Date().toISOString().split('T')[0]}
                  style={{ colorScheme: 'dark' }}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors schedule-picker"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Status</label>
                <div className="flex gap-3">
                  <label className="flex-1 cursor-pointer">
                    <input type="radio" name="status" value="paid" defaultChecked={editingInv?.status === 'paid'} className="peer hidden" />
                    <div className="text-center py-2.5 rounded-lg text-sm font-bold border border-white/10 peer-checked:bg-[#0ca3e5]/15 peer-checked:text-[#0ca3e5] peer-checked:border-[#0ca3e5]/50 text-muted transition-all">Paid</div>
                  </label>
                  <label className="flex-1 cursor-pointer">
                    <input type="radio" name="status" value="pending" defaultChecked={!editingInv || editingInv?.status === 'pending'} className="peer hidden" />
                    <div className="text-center py-2.5 rounded-lg text-sm font-bold border border-white/10 peer-checked:bg-amber-500/15 peer-checked:text-amber-500 peer-checked:border-amber-500/50 text-muted transition-all">Pending</div>
                  </label>
                  <label className="flex-1 cursor-pointer">
                    <input type="radio" name="status" value="overdue" defaultChecked={editingInv?.status === 'overdue'} className="peer hidden" />
                    <div className="text-center py-2.5 rounded-lg text-sm font-bold border border-white/10 peer-checked:bg-red-500/15 peer-checked:text-red-400 peer-checked:border-red-500/50 text-muted transition-all">Overdue</div>
                  </label>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 mt-6 border-t border-white/10">
                <button type="button" onClick={() => { setIsAddModalOpen(false); setEditingInv(null); }} className="px-4 py-2 text-sm font-medium text-muted hover:text-white transition-colors">
                  Cancel
                </button>
                <button type="submit" className="bg-[#0ca3e5] text-[#011017] px-6 py-2 rounded-lg text-[13px] font-bold hover:brightness-110 transition-all shadow-[0_0_15px_rgba(12,163,229,0.3)]">
                  {editingInv ? 'Save Changes' : 'Create Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {invoiceToDelete && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:hidden">
          <div className="bg-[#011017] border border-white/10 rounded-xl w-full max-w-sm shadow-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-2">Delete Invoice?</h3>
            <p className="text-sm text-muted mb-6">Are you sure you want to delete this invoice? The linked transaction will not be automatically deleted.</p>
            <div className="flex items-center justify-end gap-3 flex-wrap">
              <button 
                onClick={() => setInvoiceToDelete(null)}
                className="px-4 py-2 text-sm font-medium text-muted hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="bg-red-500/20 text-red-500 border border-red-500/50 px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-500 hover:text-white transition-all shadow-[0_0_15px_rgba(239,68,68,0.2)]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {invoiceToView && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-8">
          <div className="bg-white rounded-xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] relative">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0 print:hidden">
              <h3 className="text-sm font-bold text-gray-800 tracking-tight">Invoice Preview</h3>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handlePrint}
                  disabled={isGeneratingPdf}
                  className="bg-[#0ca3e5] text-white px-4 py-1.5 rounded-md text-xs font-bold hover:brightness-110 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {isGeneratingPdf ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} 
                  {isGeneratingPdf ? 'Generating PDF...' : 'Download PDF'}
                </button>
                <button onClick={() => setInvoiceToView(null)} className="text-gray-400 hover:text-gray-800 transition-colors p-1.5 rounded-lg hover:bg-gray-200">
                  <X size={16} />
                </button>
              </div>
            </div>
            
            <div ref={printRef} className="p-8 sm:p-12 overflow-y-auto w-full bg-white text-gray-800 invoice-print-area min-h-[600px]">
               <div className="flex justify-between items-start mb-12">
                  <div>
                     <h1 className="text-3xl font-black tracking-tighter text-gray-900 mb-1">INVOICE</h1>
                     <p className="text-sm text-gray-500 font-medium">#{invoiceToView.id}</p>
                  </div>
                  <div className="text-right flex flex-col items-end">
                     <div className="w-12 h-12 rounded-full bg-gray-900 flex items-center justify-center text-white font-bold text-lg mb-3">
                       {agencyProfile.name.substring(0, 2).toUpperCase()}
                     </div>
                     <h2 className="text-lg font-bold text-gray-900">{agencyProfile.name}</h2>
                     <p className="text-sm text-gray-500 mt-1 whitespace-pre-line">{agencyProfile.address}</p>
                     <p className="text-sm text-gray-500 mt-1">{agencyProfile.email}</p>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-8 mb-12">
                  <div>
                     <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Billed To</h3>
                     <h4 className="text-base font-bold text-gray-900">{getClientDetails(invoiceToView.clientId)?.company || getClientDetails(invoiceToView.clientId)?.name}</h4>
                     <p className="text-sm text-gray-600 mt-1">{getClientDetails(invoiceToView.clientId)?.email}</p>
                  </div>
                  <div className="text-right">
                     <div className="mb-4">
                       <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Issue Date</h3>
                       <p className="text-sm font-medium text-gray-900">{new Date(invoiceToView.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                     </div>
                     <div>
                       <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Payment Status</h3>
                       <p className={`inline-flex px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${
                          invoiceToView.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                          invoiceToView.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                          'bg-red-100 text-red-700'
                       }`}>
                          {invoiceToView.status}
                       </p>
                     </div>
                  </div>
               </div>

               <table className="w-full text-left border-collapse mb-12">
                  <thead>
                     <tr>
                        <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider border-b-2 border-gray-100">Description</th>
                        <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider border-b-2 border-gray-100 text-right">Amount</th>
                     </tr>
                  </thead>
                  <tbody>
                     {(invoiceToView.items && invoiceToView.items.length > 0 ? invoiceToView.items : [{ id: 'legacy', description: 'Professional Services & Consulting', amount: invoiceToView.amount }]).map((item, idx) => (
                       <tr key={item.id || idx}>
                          <td className="py-4 border-b border-gray-100 text-sm font-medium text-gray-900">
                             {item.description}
                          </td>
                          <td className="py-4 border-b border-gray-100 text-sm font-medium text-gray-900 text-right">
                             ${Number(item.amount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                          </td>
                       </tr>
                     ))}
                  </tbody>
               </table>

               <div className="flex justify-end">
                  <div className="w-64">
                     <div className="flex justify-between py-2 text-sm text-gray-600">
                        <span>Subtotal</span>
                        <span>${invoiceToView.amount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                     </div>
                     <div className="flex justify-between py-2 text-sm text-gray-600 border-b border-gray-100">
                        <span>Tax (0%)</span>
                        <span>$0.00</span>
                     </div>
                     <div className="flex justify-between py-4 text-base font-bold text-gray-900">
                        <span>Total</span>
                        <span>${invoiceToView.amount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                     </div>
                  </div>
               </div>

               <div className="mt-16 pt-8 border-t border-gray-100 text-center">
                 <p className="text-sm font-medium text-gray-400">Thank you for your business!</p>
               </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
