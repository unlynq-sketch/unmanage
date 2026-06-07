import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Upload, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { cn } from '../../lib/utils';

// We must follow Firestore Integration Skill error handling
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}
interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}
function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FeedbackModal({ isOpen, onClose }: FeedbackModalProps) {
  const [type, setType] = useState<'bug' | 'problem' | 'suggestion'>('bug');
  const [description, setDescription] = useState('');
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setType('bug');
    setDescription('');
    setScreenshotBase64(null);
    setError(null);
    setSuccess(false);
  }

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 1024 * 1024) { // 1MB limit for firestore doc
      setError("Image must be less than 1MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setScreenshotBase64(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setError("Please provide a description");
      return;
    }

    setLoading(true);
    setError(null);
    
    const path = 'feedback';
    try {
      if (!auth.currentUser) throw new Error("Must be logged in to submit feedback");
      
      await addDoc(collection(db, path), {
        userId: auth.currentUser.uid,
        userEmail: auth.currentUser.email,
        type,
        description,
        screenshot: screenshotBase64,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Failed to submit feedback");
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch (e) {}
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity"
            onClick={handleClose}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-[#011017] border border-white/10 rounded-2xl shadow-2xl overflow-hidden pointer-events-auto"
            >
              <div className="flex items-center justify-between p-4 px-6 border-b border-white/10 bg-white/5">
                <h3 className="text-lg font-semibold text-white">Submit Feedback</h3>
                <button 
                  onClick={handleClose}
                  className="p-2 -mr-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6">
                {success ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                      <CheckCircle2 size={32} />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white mb-2">Thank You!</h4>
                      <p className="text-gray-400 text-sm">Your feedback has been submitted successfully.</p>
                    </div>
                    <button
                      onClick={handleClose}
                      className="mt-4 px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors font-medium text-sm"
                    >
                      Close
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {error && (
                      <div className="flex items-center gap-2 p-3 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg">
                        <AlertCircle size={16} className="shrink-0" />
                        <p>{error}</p>
                      </div>
                    )}

                    <div className="space-y-3">
                      <label className="text-sm font-medium text-gray-300">Feedback Type</label>
                      <div className="flex gap-2">
                        {(['bug', 'problem', 'suggestion'] as const).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setType(t)}
                            className={cn(
                              "flex-1 py-2 px-3 rounded-lg border text-sm font-medium capitalize transition-all",
                              type === t 
                                ? "bg-white/10 border-white/20 text-white" 
                                : "bg-transparent border-white/5 text-gray-400 hover:bg-white/5"
                            )}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">Description</label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Please describe the issue or suggestion..."
                        className="w-full h-32 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0ca3e5]/50 focus:border-transparent placeholder:text-gray-600 resize-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300 flex items-center justify-between">
                        <span>Screenshot (Optional)</span>
                        {screenshotBase64 && (
                           <button 
                             type="button" 
                             onClick={() => setScreenshotBase64(null)}
                             className="text-xs text-red-400 hover:text-red-300"
                           >
                             Remove
                           </button>
                        )}
                      </label>
                      
                      {screenshotBase64 ? (
                        <div className="relative w-full h-32 rounded-xl border border-white/10 overflow-hidden bg-black/40">
                          <img src={screenshotBase64} alt="Screenshot" className="w-full h-full object-contain" />
                        </div>
                      ) : (
                        <div 
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full h-24 border border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 hover:border-white/40 transition-colors group"
                        >
                          <Upload size={20} className="text-gray-500 group-hover:text-gray-300 mb-2 transition-colors" />
                          <span className="text-xs text-gray-500 group-hover:text-gray-300 transition-colors">Click to upload image (Max 1MB)</span>
                        </div>
                      )}
                      <input 
                        type="file" 
                        accept="image/png, image/jpeg, image/webp" 
                        ref={fileInputRef} 
                        className="hidden" 
                        onChange={handleFileChange}
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex justify-center items-center gap-2 px-4 py-3 bg-[#0ca3e5] hover:bg-[#0ca3e5]/90 text-[#011017] rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading && <Loader2 size={18} className="animate-spin" />}
                        Submit Feedback
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
