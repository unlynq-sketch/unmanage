import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, ShieldAlert, ShieldCheck, UserCheck, UserX, Loader2, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';

interface User {
  id: string;
  email: string;
  app_metadata: {
    status?: 'pending' | 'approved' | 'rejected';
  };
  created_at: string;
}

export function AdminPanel() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUsers(data.users || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAction = async (userId: string, action: 'approve' | 'reject') => {
    setActionLoading(userId);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`/api/admin/users/${userId}/${action}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      
      // Update local state
      setUsers(users.map(u => 
        u.id === userId 
          ? { ...u, app_metadata: { ...u.app_metadata, status: action === 'approve' ? 'approved' : 'rejected' } } 
          : u
      ));
    } catch (err: any) {
      alert(`Failed to ${action} user: ${err.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'approved': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'rejected': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'approved': return <ShieldCheck size={14} />;
      case 'rejected': return <ShieldAlert size={14} />;
      default: return <Shield size={14} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white tracking-tight">Access Control</h2>
        <button 
          onClick={fetchUsers}
          className="p-2 ml-auto text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
          title="Refresh"
        >
          <RefreshCw size={18} className={cn(loading && "animate-spin")} />
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="bg-black/20 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-sm">
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr] p-4 text-xs font-medium text-gray-400 uppercase tracking-wider border-b border-white/5 bg-white/5">
          <div>User Account</div>
          <div>Status</div>
          <div>Joined</div>
          <div className="text-right">Actions</div>
        </div>

        <div className="divide-y divide-white/5">
          {loading && users.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center text-gray-500 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#0ca3e5]" />
              <p>Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <p>No registered users found.</p>
            </div>
          ) : (
            <AnimatePresence>
              {users.map((user) => {
                const status = user.app_metadata?.status || 'pending';
                const isPending = status === 'pending';
                
                return (
                  <motion.div 
                    key={user.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="grid grid-cols-[2fr_1fr_1fr_1fr] p-4 items-center gap-4 transition-colors hover:bg-white/[0.02]"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0ca3e5] to-purple-600 flex items-center justify-center text-white/90 font-bold text-xs flex-shrink-0">
                        {user.email.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-200 truncate">{user.email}</p>
                        <p className="text-[10px] text-gray-500 font-mono truncate">{user.id}</p>
                      </div>
                    </div>
                    
                    <div>
                      <span className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border",
                        getStatusColor(status)
                      )}>
                        {getStatusIcon(status)}
                        {status}
                      </span>
                    </div>
                    
                    <div className="text-xs text-gray-400">
                      {new Date(user.created_at).toLocaleDateString()}
                    </div>
                    
                    <div className="text-right flex items-center justify-end gap-2">
                       {actionLoading === user.id ? (
                         <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                       ) : (
                         <>
                           {status !== 'approved' && (
                             <button
                               onClick={() => handleAction(user.id, 'approve')}
                               className="p-1.5 bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded-md transition-colors"
                               title="Approve User"
                             >
                               <UserCheck size={16} />
                             </button>
                           )}
                           {status !== 'rejected' && (
                             <button
                               onClick={() => handleAction(user.id, 'reject')}
                               className="p-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-md transition-colors"
                               title="Reject User"
                             >
                               <UserX size={16} />
                             </button>
                           )}
                         </>
                       )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
