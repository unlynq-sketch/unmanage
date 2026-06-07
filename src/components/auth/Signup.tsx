import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, CheckCircle2, AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react';

interface SignupProps {
  onSuccess: (user: any) => void;
  onSwitchToLogin: () => void;
}

export function Signup({ onSuccess, onSwitchToLogin }: SignupProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      if (secretKey !== 'unmanage2026') {
        throw new Error('Invalid Secret Invite Key.');
      }
      
      const { auth, db, createUserWithEmailAndPassword } = await import('../../lib/firebase');
      const { doc, setDoc } = await import('firebase/firestore');
      
      const result = await createUserWithEmailAndPassword(auth, email, password);

      // Save user profile to Firestore
      await setDoc(doc(db, 'users', result.user.uid), {
        id: result.user.uid,
        email: result.user.email || email,
        name: result.user.displayName || (result.user.email ? result.user.email.split('@')[0] : email.split('@')[0]), // Give a default name
        photoURL: result.user.photoURL || null,
        createdAt: new Date().toISOString()
      }, { merge: true });

      setSuccessMsg('Account created successfully.');
      setTimeout(() => {
        onSwitchToLogin();
      }, 2000);
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        setError('A user is already registered with this email.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Email/Password registration is not enabled in your Firebase Console. Please enable it under Authentication > Sign-in method.');
      } else {
        setError(err.message || 'Signup failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      setError(null);
      if (!secretKey) {
        throw new Error('Please enter the Secret Invite Key before signing up with Google.');
      }
      
      // Basic client-side check for the secret key
      if (secretKey !== 'unmanage2026') {
        throw new Error('Invalid Secret Invite Key.');
      }

      setLoading(true);
      const { auth, db, googleProvider, signInWithPopup } = await import('../../lib/firebase');
      const { doc, setDoc } = await import('firebase/firestore');
      
      const result = await signInWithPopup(auth, googleProvider);
      
      // Save user profile to Firestore
      await setDoc(doc(db, 'users', result.user.uid), {
        id: result.user.uid,
        email: result.user.email || null,
        name: result.user.displayName || (result.user.email ? result.user.email.split('@')[0] : 'User'),
        photoURL: result.user.photoURL || null,
        createdAt: new Date().toISOString()
      }, { merge: true });

      setSuccessMsg('Google Account registered and approved successfully.');
      setTimeout(() => {
        onSwitchToLogin();
      }, 2000);
    } catch (err: any) {
      if (err.code === 'auth/unauthorized-domain') {
        setError('This domain is not authorized for Google Sign-In. Add it in Firebase Console > Authentication > Settings > Authorized domains.');
      } else {
        setError(err.message || 'Google Sign-Up failed');
      }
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
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-12 py-3 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors placeholder:text-gray-600"
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5 ml-1">Secret Invite Key</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="password"
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              placeholder="Enter master or invite key"
              required
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors placeholder:text-gray-600"
            />
          </div>
          <p className="text-[10px] text-gray-500 mt-1 ml-1">Only authorized users with physical access or invite keys can register.</p>
        </div>

        <button
          type="submit"
          disabled={loading || !email || !password || !secretKey || !!successMsg}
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

      <div className="mt-6 flex items-center justify-between before:flex-1 before:border-t before:border-white/10 after:flex-1 after:border-t after:border-white/10">
         <span className="px-4 text-xs text-gray-500 font-medium">OR</span>
      </div>

      <button
         onClick={handleGoogleSignup}
         type="button"
         className="mt-6 w-full flex items-center justify-center gap-3 py-3 bg-white/5 border border-white/10 text-white text-sm font-medium rounded-xl hover:bg-white/10 transition-colors"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Sign Up with Google
      </button>
      
      <div className="mt-8 text-center">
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

