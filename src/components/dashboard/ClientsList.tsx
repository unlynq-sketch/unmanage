import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Mail, Building, ArrowRight, Pencil, Trash2, X } from 'lucide-react';
import { Client } from '../../types';

export function ClientsList({ 
  clients, 
  setClients, 
  onClientSelect 
}: { 
  clients: Client[], 
  setClients: React.Dispatch<React.SetStateAction<Client[]>>, 
  onClientSelect?: (id: string) => void 
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [clientToDelete, setClientToDelete] = useState<string | null>(null);

  const handleOpenAdd = () => {
    setEditingClient(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (client: Client, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setClientToDelete(id);
  };

  const confirmDelete = () => {
    if (clientToDelete) {
      setClients(clients.filter(c => c.id !== clientToDelete));
      setClientToDelete(null);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const newClient: Client = {
      id: editingClient ? editingClient.id : `CLI-${Date.now()}`,
      name: formData.get('name') as string,
      company: formData.get('company') as string,
      email: formData.get('email') as string,
      status: formData.get('status') as 'active' | 'inactive',
      revenue: Number(formData.get('revenue')) || 0,
    };

    if (editingClient) {
      setClients(clients.map(c => c.id === editingClient.id ? newClient : c));
    } else {
      setClients([...clients, newClient]);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="glass-panel p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02]">
        <div>
           <h3 className="text-lg font-bold text-white tracking-tight">Clients Selection</h3>
           <p className="text-xs text-muted mt-1">Manage and view your client relationships</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="w-full sm:w-auto bg-[#0ca3e5] text-[#011017] px-4 py-2 rounded-lg text-[13px] font-bold hover:brightness-110 transition-all shadow-[0_0_15px_rgba(12,163,229,0.3)] whitespace-nowrap"
        >
          + Add Client
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {clients.map((client) => (
          <div 
            key={client.id} 
            className="glass-panel p-5 rounded-xl group hover:border-[#0ca3e5]/30 transition-all duration-300 relative overflow-hidden flex flex-col border border-white/5 bg-white/[0.02]"
          >
            {/* Status Indicator Bar */}
            <div className={`absolute top-0 left-0 w-1 h-full ${client.status === 'active' ? 'bg-[#0ca3e5]' : 'bg-gray-500'}`} />

            <div className="flex justify-between items-start mb-5">
              <div>
                <h4 className="text-base font-bold text-white group-hover:text-[#0ca3e5] transition-colors">{client.name}</h4>
                <div className="flex items-center gap-1.5 mt-1 text-[13px] text-muted">
                   <Building size={13} />
                   <span>{client.company}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => handleOpenEdit(client, e)}
                  className="p-1.5 text-muted hover:text-[#0ca3e5] rounded-md hover:bg-white/10 transition-colors"
                  title="Edit Client"
                >
                   <Pencil size={14} />
                </button>
                <button 
                  onClick={(e) => handleDeleteClick(client.id, e)}
                  className="p-1.5 text-muted hover:text-red-400 rounded-md hover:bg-white/10 transition-colors"
                  title="Delete Client"
                >
                   <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="space-y-3 mb-5 flex-1">
              <div className="flex items-center gap-2.5 text-[13px] text-gray-300">
                <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center border border-white/10 shrink-0">
                  <Mail size={12} className="text-[#0ca3e5]" />
                </div>
                <a 
                  href={`mailto:${client.email}`} 
                  onClick={(e) => e.stopPropagation()} 
                  className="hover:text-white hover:underline truncate"
                  title={`Send email to ${client.email}`}
                >
                  {client.email}
                </a>
              </div>
            </div>
            
            <div className="flex justify-between items-end border-t border-white/5 pt-4 mb-4">
              <div>
                <p className="text-[11px] text-muted font-medium mb-1 uppercase tracking-wider">LTV Revenue</p>
                <p className="text-base font-bold text-white">${client.revenue.toLocaleString()}</p>
              </div>
              <span className={`px-2 py-1 rounded-[4px] text-[9px] font-bold uppercase tracking-wider ${
                client.status === 'active' ? 'bg-[#0ca3e5]/10 text-[#0ca3e5] border border-[#0ca3e5]/20' : 'bg-white/5 text-muted border border-white/10'
              }`}>
                {client.status}
              </span>
            </div>

            <button 
              onClick={() => onClientSelect?.(client.id)}
              className="w-full py-2 bg-white/5 hover:bg-[#0ca3e5]/10 text-white hover:text-[#0ca3e5] text-[13px] font-semibold rounded-lg transition-all flex items-center justify-center gap-2 border border-transparent hover:border-[#0ca3e5]/20 mt-auto"
            >
              View Dashboard
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        ))}
        {clients.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted border border-dashed border-white/10 rounded-xl">
            No clients found. Add a client to get started.
          </div>
        )}
      </div>

      {clientToDelete && createPortal(
        <div className="fixed top-0 left-0 w-full h-full z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#011017] border border-white/10 rounded-xl w-full max-w-sm shadow-2xl p-6 text-center mx-auto">
            <h3 className="text-lg font-bold text-white mb-2">Delete Client?</h3>
            <p className="text-sm text-muted mb-6">This action cannot be undone. All data related to this client will be removed.</p>
            <div className="flex justify-center gap-3">
              <button 
                onClick={() => setClientToDelete(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors border border-white/10"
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

      {isModalOpen && createPortal(
        <div className="fixed top-0 left-0 w-full h-full z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#011017] border border-white/10 rounded-xl w-full max-w-md shadow-2xl overflow-hidden mx-auto max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-5 border-b border-white/5 shrink-0">
              <h2 className="text-lg font-bold text-white">
                {editingClient ? 'Edit Client' : 'Add New Client'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-muted hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto w-full">
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Full Name</label>
                <input 
                  autoFocus
                  required
                  name="name"
                  defaultValue={editingClient?.name || ''}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                  placeholder="e.g. Jane Doe"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Company</label>
                <input 
                  required
                  name="company"
                  defaultValue={editingClient?.company || ''}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                  placeholder="e.g. Acme Corp"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Email Address</label>
                <input 
                  required
                  type="email"
                  name="email"
                  defaultValue={editingClient?.email || ''}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                  placeholder="jane@example.com"
                />
              </div>
              <div className="border-t border-white/5 pt-4 mt-2">
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Status</label>
                  <select 
                    name="status"
                    defaultValue={editingClient?.status || 'active'}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors appearance-none"
                  >
                    <option value="active" className="bg-[#011017]">Active</option>
                    <option value="inactive" className="bg-[#011017]">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-white/5 mt-6">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-muted hover:text-white hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-[#0ca3e5] text-[#011017] px-5 py-2 rounded-lg text-sm font-bold hover:brightness-110 transition-all shadow-[0_0_15px_rgba(12,163,229,0.3)]"
                >
                  {editingClient ? 'Save Changes' : 'Add Client'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

