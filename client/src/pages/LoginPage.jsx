import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Home, Mail, Lock, LogIn, Chrome, ShieldCheck, KeyRound, ArrowLeft, RefreshCw } from 'lucide-react';

export default function LoginPage() {
  const { user, login, verify2FALogin, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 2FA Challenge States
  const [isTwoFactorMode, setIsTwoFactorMode] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [fetchingDemoCode, setFetchingDemoCode] = useState(false);

  // Auto-redirect if user is already logged in
  useEffect(() => {
    if (user && !isTwoFactorMode) {
      const destination = location.state?.from || (user.role === 'admin' ? '/admin' : user.role === 'owner' ? '/owner' : '/buyer');
      navigate(destination, { replace: true });
    }
  }, [user, navigate, location, isTwoFactorMode]);

  const redirectAfterLogin = (userData) => {
    const userRole = userData?.role || user?.role || 'buyer';
    const destination = location.state?.from || (userRole === 'admin' ? '/admin' : userRole === 'owner' ? '/owner' : '/buyer');
    navigate(destination, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.twoFactorRequired) {
      setIsTwoFactorMode(true);
      setTempToken(res.tempToken);
      setPendingEmail(res.email);
      return;
    }

    if (res.success) {
      redirectAfterLogin(res.user);
    } else {
      setError(res.message);
    }
  };

  const handle2FAVerify = async (e) => {
    e.preventDefault();
    if (!totpCode || totpCode.length < 6) {
      setError('Please enter a 6-digit Google Authenticator code.');
      return;
    }

    setError('');
    setLoading(true);

    const res = await verify2FALogin(tempToken, totpCode);
    setLoading(false);

    if (res.success) {
      redirectAfterLogin(res.user);
    } else {
      setError(res.message);
    }
  };

  const handleGetDemoCode = async () => {
    setFetchingDemoCode(true);
    try {
      const res = await api.post('/auth/2fa/demo-code', {
        tempToken,
        email: pendingEmail
      });
      if (res.data.code) {
        setTotpCode(res.data.code);
        setError('');
      }
    } catch (err) {
      setError('Could not fetch demo 2FA code.');
    } finally {
      setFetchingDemoCode(false);
    }
  };

  const handleQuickLogin = async (role) => {
    setError('');
    setLoading(true);
    let qEmail = 'buyer@estate.com';
    let qPass = 'buyer123';

    if (role === 'admin') {
      qEmail = 'admin@estate.com';
      qPass = 'admin123';
    } else if (role === 'owner') {
      qEmail = 'owner@estate.com';
      qPass = 'owner123';
    }

    setEmail(qEmail);
    setPassword(qPass);

    const res = await login(qEmail, qPass);
    setLoading(false);

    if (res.twoFactorRequired) {
      setIsTwoFactorMode(true);
      setTempToken(res.tempToken);
      setPendingEmail(res.email);
      return;
    }

    if (res.success) {
      redirectAfterLogin(res.user);
    } else {
      setError(res.message);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    const googlePayload = {
      email: 'alex.google@gmail.com',
      name: 'Alex Google (Buyer)',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop',
      googleId: 'g_id_10283928139'
    };
    const res = await googleLogin(googlePayload);
    setLoading(false);

    if (res.twoFactorRequired) {
      setIsTwoFactorMode(true);
      setTempToken(res.tempToken);
      setPendingEmail(res.email);
      return;
    }

    if (res.success) {
      redirectAfterLogin(res.user);
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6 glass-card p-8 rounded-3xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900/60 shadow-xl">
        
        {isTwoFactorMode ? (
          /* 2FA Google Authenticator Verification UI */
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white mx-auto shadow-lg shadow-emerald-500/20">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Google Authenticator 2FA</h2>
              <p className="text-xs text-slate-400">
                Enter the 6-digit verification code from your Google Authenticator app for <span className="font-semibold text-slate-700 dark:text-slate-300">{pendingEmail}</span>.
              </p>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 p-3.5 text-xs font-semibold text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 border border-rose-100 dark:border-rose-900">
                {error}
              </div>
            )}

            <form onSubmit={handle2FAVerify} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400">6-Digit Code</label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-center text-lg tracking-[0.4em] font-mono font-bold focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white/50 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-100 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white hover:bg-emerald-700 shadow-md hover:shadow-emerald-500/10 transition-all disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                {loading ? 'Verifying 2FA Code...' : 'Verify & Sign In'}
              </button>
            </form>

            <div className="border-t border-slate-100 pt-4 dark:border-slate-800 space-y-3">
              <button
                onClick={handleGetDemoCode}
                disabled={fetchingDemoCode}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-750 transition-all"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${fetchingDemoCode ? 'animate-spin' : ''}`} />
                Get Demo 2FA Code
              </button>

              <button
                onClick={() => {
                  setIsTwoFactorMode(false);
                  setTotpCode('');
                  setError('');
                }}
                className="w-full flex items-center justify-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Standard Login
              </button>
            </div>
          </div>
        ) : (
          /* Standard Login Form UI */
          <>
            <div className="text-center space-y-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white mx-auto shadow-md">
                <Home className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Welcome Back</h2>
              <p className="text-xs text-slate-400">Enter your credentials to manage properties</p>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 p-3.5 text-xs font-semibold text-rose-600 dark:bg-rose-950/20 dark:text-rose-450 border border-rose-100 dark:border-rose-900">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white/50 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Password</label>
                  <a href="#" className="text-[10px] text-blue-600 hover:underline dark:text-blue-400">Forgot Password?</a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white/50 dark:bg-slate-850 dark:border-slate-700 dark:text-slate-200 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white hover:bg-blue-700 shadow-md hover:shadow-blue-500/10 transition-all disabled:opacity-50"
              >
                <LogIn className="h-4 w-4" />
                {loading ? 'Verifying...' : 'Sign In'}
              </button>
            </form>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
              <span className="flex-shrink mx-3 text-[10px] font-bold text-slate-400 uppercase">Or continue with</span>
              <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
            </div>

            {/* Google OAuth simulation button */}
            <button
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-350 transition-all"
            >
              <Chrome className="h-4 w-4 text-blue-500" />
              Sign in with Google
            </button>

            {/* Quick Testing logins */}
            <div className="border-t border-slate-100 pt-4 dark:border-slate-800 space-y-2">
              <p className="text-[10px] font-bold text-slate-400 text-center uppercase">Testing Quick Accounts</p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleQuickLogin('buyer')}
                  className="rounded-lg bg-emerald-50 px-2 py-1.5 text-[10px] font-bold text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400"
                >
                  Buyer Acc
                </button>
                <button
                  onClick={() => handleQuickLogin('owner')}
                  className="rounded-lg bg-blue-50 px-2 py-1.5 text-[10px] font-bold text-blue-600 hover:bg-blue-100 dark:bg-blue-950/20 dark:text-blue-400"
                >
                  Owner Acc
                </button>
                <button
                  onClick={() => handleQuickLogin('admin')}
                  className="rounded-lg bg-purple-50 px-2 py-1.5 text-[10px] font-bold text-purple-600 hover:bg-purple-100 dark:bg-purple-950/20 dark:text-purple-400"
                >
                  Admin Acc
                </button>
              </div>
            </div>

            <p className="text-center text-xs text-slate-500">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
                Sign up
              </Link>
            </p>
          </>
        )}

      </div>
    </div>
  );
}
