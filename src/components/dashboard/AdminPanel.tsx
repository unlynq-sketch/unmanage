import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, ShieldAlert, ShieldCheck, UserCheck, UserX, Loader2, RefreshCw, MessageSquare, ExternalLink } from 'lucide-react';
import { collection, getDocs, updateDoc, doc, orderBy, query } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { cn } from '../../lib/utils';

interface User {
  id: string;
  email: string;
  app_metadata: {
    status?: 'pending' | 'approved' | 'rejected';
  };
  created_at: string;
}

interface Feedback {
  id: string;
  userId: string;
  userEmail: string;
  type: string;
  description: string;
  screenshot?: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: any;
}

export function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'users' | 'feedback'>('feedback');
  const [users, setUsers] = useState<User[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);

  const fetchUsers = async () => {
    // Mocking users to prevent errors since we transitioned to Firebase 
    // without setting up Firebase Admin SDK yet.
    setTimeout(() => {
      setUsers([
         { id: '1', email: 'unlynq@gmail.com', app_metadata: { status: 'approved' }, created_at: new Date().toISOString() },
         { id: '2', email: 'testclient@example.com', app_metadata: { status: 'pending' }, created_at: new Date().toISOString() },
      ]);
    }, 500);
  };

  const fetchFeedback = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = query(collection(db, 'feedback'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Feedback[];
      setFeedbacks(data);
    } catch (err: any) {
      if (err.code === 'permission-denied') {
         setError("Permission denied viewing feedback. Check Firestore rules.");
      } else {
         setError(err.message || 'Failed to fetch feedback');
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    if (activeTab === 'users') fetchUsers();
    else fetchFeedback();
  };

  useEffect(() => {
    refreshData();
  }, [activeTab]);

  const handleUserAction = async (userId: string, action: 'approve' | 'reject') => {
    setActionLoading(userId);
    try {
      setTimeout(() => {
        setUsers(users.map(u => 
          u.id === userId 
            ? { ...u, app_metadata: { ...u.app_metadata, status: action === 'approve' ? 'approved' : 'rejected' } } 
            : u
        ));
        setActionLoading(null);
      }, 500);
    } catch (err: any) {
      alert(`Failed to ${action} user: ${err.message}`);
      setActionLoading(null);
    }
  };

  const handleFeedbackAction = async (feedbackId: string, action: 'resolved' | 'dismissed') => {
    setActionLoading(feedbackId);
    try {
      await updateDoc(doc(db, 'feedback', feedbackId), { status: action });
      setFeedbacks(feedbacks.map(f => 
        f.id === feedbackId ? { ...f, status: action } : f
      ));
    } catch (err: any) {
      alert(`Failed to ${action} feedback: ${err.message}`);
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

  const getFeedbackTypeColor = (type: string) => {
    switch (type) {
      case 'bug': return 'text-red-400 bg-red-400/10 border-red-400/20';
      case 'suggestion': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      default: return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
    }
  };

  const getFeedbackStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'dismissed': return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
      default: return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    }
  };

  return (
    <div className="space-y-6">
      {selectedScreenshot && (
         <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4" onClick={() => setSelectedScreenshot(null)}>
           <div className="relative max-w-4xl max-h-full">
             <button className="absolute -top-10 right-0 text-white hover:text-gray-300">Close</button>
             <img src={selectedScreenshot} alt="Screenshot" className="max-w-full max-h-[90vh] object-contain rounded-xl border border-white/20 shadow-2xl" />
           </div>
         </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <h2 className="text-xl font-bold text-white tracking-tight">Admin Terminal</h2>
          <div className="flex bg-white/5 p-1 rounded-lg">
             <button 
               onClick={() => setActiveTab('feedback')}
               className={cn("px-4 py-1.5 rounded-md text-xs font-semibold transition-all", activeTab === 'feedback' ? "bg-white/10 text-white shadow-sm" : "text-gray-400 hover:text-gray-200")}
             >
               Feedback
             </button>
             <button 
               onClick={() => setActiveTab('users')}
               className={cn("px-4 py-1.5 rounded-md text-xs font-semibold transition-all", activeTab === 'users' ? "bg-white/10 text-white shadow-sm" : "text-gray-400 hover:text-gray-200")}
             >
               Pending Users
             </button>
          </div>
        </div>
        <button 
          onClick={refreshData}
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

      {activeTab === 'users' ? (
        <div className="bg-black/20 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-sm">
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr] p-4 text-xs font-medium text-gray-400 uppercase tracking-wider border-b border-white/5 bg-white/5">
            <div>User Account</div>
            <div>Status</div>
            <div>Joined</div>
            <div className="text-right">Actions</div>
          </div>

          <div className="divide-y divide-white/5">
            {!loading && users.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <p>No registered users found.</p>
              </div>
            ) : (
              <AnimatePresence>
                {users.map((user) => {
                  const status = user.app_metadata?.status || 'pending';
                  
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
                                 onClick={() => handleUserAction(user.id, 'approve')}
                                 className="p-1.5 bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded-md transition-colors"
                                 title="Approve User"
                               >
                                 <UserCheck size={16} />
                               </button>
                             )}
                             {status !== 'rejected' && (
                               <button
                                 onClick={() => handleUserAction(user.id, 'reject')}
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
      ) : (
        <div className="grid gap-4">
          {loading && feedbacks.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center text-gray-500 gap-3 bg-black/20 border border-white/5 rounded-2xl">
              <Loader2 className="w-8 h-8 animate-spin text-[#0ca3e5]" />
              <p>Loading feedback...</p>
            </div>
          ) : feedbacks.length === 0 ? (
            <div className="p-12 text-center text-gray-500 bg-black/20 border border-white/5 rounded-2xl">
              <MessageSquare className="mx-auto h-8 w-8 opacity-20 mb-3" />
              <p>No feedback reports yet.</p>
            </div>
          ) : (
            <AnimatePresence>
              {feedbacks.map((item) => (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-black/20 border border-white/5 rounded-2xl p-5 flex flex-col sm:flex-row gap-5 items-start backdrop-blur-sm"
                >
                  <div className="flex-1 space-y-3 w-full">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <span className={cn(
                           "inline-flex px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border",
                           getFeedbackTypeColor(item.type)
                         )}>
                           {item.type}
                         </span>
                         <span className={cn(
                           "inline-flex px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border",
                           getFeedbackStatusColor(item.status)
                         )}>
                           {item.status}
                         </span>
                         <span className="text-xs text-gray-500">
                           {item.createdAt?.toDate ? item.createdAt.toDate().toLocaleString() : 'Just now'}
                         </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {actionLoading === item.id ? (
                           <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                        ) : (
                          <>
                           {item.status !== 'resolved' && (
                             <button
                               onClick={() => handleFeedbackAction(item.id, 'resolved')}
                               className="text-xs px-2 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded hover:bg-green-500/20 transition-colors"
                             >
                               Resolve
                             </button>
                           )}
                           {item.status !== 'dismissed' && (
                             <button
                               onClick={() => handleFeedbackAction(item.id, 'dismissed')}
                               className="text-xs px-2 py-1 bg-gray-500/10 text-gray-400 border border-gray-500/20 rounded hover:bg-gray-500/20 transition-colors"
                             >
                               Dismiss
                             </button>
                           )}
                          </>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-sm text-gray-300 whitespace-pre-wrap">{item.description}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-gray-500 bg-white/5 px-3 py-1.5 rounded w-fit">
                      <div className="w-4 h-4 rounded-full bg-gradient-to-br from-[#0ca3e5] to-purple-600 flex items-center justify-center text-white/90 font-bold text-[8px] flex-shrink-0">
                        {item.userEmail ? item.userEmail.charAt(0).toUpperCase() : '?'}
                      </div>
                      {item.userEmail}
                    </div>
                  </div>
                  
                  {item.screenshot && (
                    <div 
                      onClick={() => setSelectedScreenshot(item.screenshot || null)}
                      className="relative w-full sm:w-32 h-24 rounded-lg bg-black/40 border border-white/10 overflow-hidden cursor-pointer group shrink-0"
                    >
                       <img src={item.screenshot} alt="Attachment" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                       <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                         <ExternalLink className="text-white" size={16} />
                       </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      )}
    </div>
  );
}
