import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface SignupProps {
  onSuccess: (user: any) => void;
  onSwitchToLogin: () => void;
}

export function Signup({ onSuccess, onSwitchToLogin }: SignupProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to sign up');
      }

      setSuccessMsg(data.message || 'Account created successfully.');
      setTimeout(() => {
        onSwitchToLogin(); // Send them to login page to attempt login which will say pending
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#111b21] p-8 rounded-2xl border border-white/5 max-w-md w-full shadow-2xl relative z-20">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Create Account</h1>
        <p className="text-gray-400 text-sm">Sign up for Unmanaged. Accounts require approval.</p>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-200">{error}</p>
        </motion.div>
      )}

      {successMsg && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-3 bg-green-500/10 border border-green-500/20 rounded-xl flex items-start gap-3"
        >
          <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-200">{successMsg}</p>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5 ml-1">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors placeholder:text-gray-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5 ml-1">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors placeholder:text-gray-600"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !email || !password || !!successMsg}
          className="w-full flex items-center justify-center gap-2 py-3 mt-6 bg-[#0ca3e5] text-[#011017] text-sm font-bold rounded-xl hover:brightness-110 transition-all shadow-[0_0_15px_rgba(12,163,229,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5" />
              Sign Up
            </>
          )}
        </button>
      </form>
      
      <div className="mt-6 text-center">
        <button 
          onClick={onSwitchToLogin}
          type="button"
          className="text-xs text-gray-400 hover:text-white transition-colors"
        >
          Already have an account? <span className="text-[#0ca3e5]">Login here</span>
        </button>
      </div>
    </div>
  );
}

