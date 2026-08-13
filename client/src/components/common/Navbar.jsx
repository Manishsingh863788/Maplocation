import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useSocket } from '../../context/SocketContext';
import { 
  Home, 
  Bell, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  User, 
  LogOut, 
  MessageSquare, 
  Calendar, 
  FileText, 
  Settings, 
  Shield,
  ShieldCheck
} from 'lucide-react';
import TwoFactorModal from './TwoFactorModal';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const { notifications, markAllNotificationsAsRead, clearNotification } = useSocket();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [twoFactorOpen, setTwoFactorOpen] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'owner') return '/owner';
    return '/buyer';
  };

  return (
    <nav className="glass-nav sticky top-0 z-50 w-full transition-all duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white transition-transform group-hover:scale-105">
                <Home className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-emerald-400">
                EstateFinder
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/course" className="text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 transition-colors">
              Course
            </Link>
            <Link to="/investment" className="text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 transition-colors">
              Investment
            </Link>
            <Link to="/" className="text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 transition-colors">
              Laws
            </Link>
            <Link to="/blogs" className="text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 transition-colors">
              Blogs
            </Link>
          </div>

          {/* Right Utilities */}
          <div className="hidden md:flex items-center gap-4">
            {/* Dark Mode Toggle */}
            <button 
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:scale-105 transition-all"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-blue-600" />}
            </button>

            {/* Notifications Center */}
            {isAuthenticated && (
              <div className="relative">
                <button 
                  onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:scale-105 transition-all"
                >
                  <Bell className="h-4 w-4" />
                  {unreadNotifs.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white animate-pulse">
                      {unreadNotifs.length}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white p-4 shadow-xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 transition-all z-50">
                    <div className="flex items-center justify-between border-b pb-2 dark:border-slate-800">
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Notifications</span>
                      {unreadNotifs.length > 0 && (
                        <button 
                          onClick={markAllNotificationsAsRead}
                          className="text-xs text-blue-600 hover:underline dark:text-blue-400"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="mt-2 max-h-60 overflow-y-auto space-y-2">
                      {notifications.length === 0 ? (
                        <p className="text-center text-xs text-slate-400 py-6">No notifications yet.</p>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id}
                            className={`flex flex-col p-2.5 rounded-lg text-xs relative ${notif.read ? 'bg-slate-50/50 dark:bg-slate-800/30' : 'bg-blue-50/50 dark:bg-blue-900/10 border-l-2 border-blue-500'}`}
                          >
                            <button 
                              onClick={() => clearNotification(notif.id)}
                              className="absolute top-1.5 right-1.5 text-slate-400 hover:text-slate-600"
                            >
                              <X className="h-3 w-3" />
                            </button>
                            <span className="font-semibold text-slate-700 dark:text-slate-300 pr-4">{notif.title}</span>
                            <span className="text-slate-500 dark:text-slate-400 mt-0.5">{notif.message}</span>
                            <span className="text-[10px] text-slate-400 mt-1">
                              {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* User Profile / Login */}
            {isAuthenticated ? (
              <div className="relative">
                <button 
                  onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
                  className="flex items-center gap-2 rounded-full border border-slate-200 p-1 pr-3 hover:shadow-md dark:border-slate-800 transition-all"
                >
                  <img 
                    src={user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.name}`} 
                    alt="user avatar" 
                    className="h-8 w-8 rounded-full object-cover bg-slate-100"
                  />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 max-w-[80px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                </button>

                {/* Profile Dropdown */}
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white p-2 shadow-xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 transition-all z-50">
                    <div className="px-3 py-2 border-b dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{user.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      <Link 
                        to={getDashboardLink()}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50"
                      >
                        <User className="h-4 w-4" />
                        My Dashboard
                      </Link>
                      {user.role === 'admin' && (
                        <Link 
                          to="/admin"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50"
                        >
                          <Shield className="h-4 w-4 text-emerald-500" />
                          Admin Console
                        </Link>
                      )}
                      <button 
                        onClick={() => { setTwoFactorOpen(true); setProfileOpen(false); }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50"
                      >
                        <ShieldCheck className="h-4 w-4 text-emerald-500" />
                        2FA Security (Google Auth)
                      </button>
                      <button 
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/20"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link 
                  to="/login"
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-all"
                >
                  Log In
                </Link>
                <Link 
                  to="/register"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 shadow-md hover:shadow-blue-500/10 transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button 
              onClick={toggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600"
            >
              {isDarkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-blue-600" />}
            </button>
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-white px-4 py-4 space-y-3 shadow-lg dark:bg-slate-900 dark:border-slate-800">
          <Link 
            to="/course" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            Course
          </Link>
          <Link 
            to="/investment" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-650 dark:text-slate-300"
          >
            Investment
          </Link>
          <Link 
            to="/" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-650 dark:text-slate-300"
          >
            Laws
          </Link>
          <Link 
            to="/blogs" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-650 dark:text-slate-300"
          >
            Blogs
          </Link>
          
          <div className="border-t pt-3 dark:border-slate-800">
            {isAuthenticated ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <img src={user.avatar} alt="user profile" className="h-8 w-8 rounded-full" />
                  <div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{user.name}</p>
                    <p className="text-[10px] text-slate-400">{user.email}</p>
                  </div>
                </div>
                <Link 
                  to={getDashboardLink()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-2"
                >
                  My Dashboard
                </Link>
                <button 
                  onClick={handleLogout}
                  className="flex w-full items-center text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 py-2 rounded-lg px-2"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link 
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-200"
                >
                  Log In
                </Link>
                <Link 
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      <TwoFactorModal isOpen={twoFactorOpen} onClose={() => setTwoFactorOpen(false)} />
    </nav>
  );
}
