import { useState, useEffect } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import AdminDashboard from './AdminDashboard';
import AdminSettings from './AdminSettings';
import AdminBlockedIps from './AdminBlockedIps';
import { motion } from 'framer-motion';

export default function AdminLayout() {
  const [activeTab, setActiveTab] = useState('leads');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loginAdmin = useMutation(api.auth.login);

  // Check localStorage on mount
  useEffect(() => {
    const auth = localStorage.getItem('peerbros_admin_auth');
    if (auth) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      const result = await loginAdmin({ email, password });
      if (result.success) {
        setIsAuthenticated(true);
        localStorage.setItem('peerbros_admin_auth', email);
      } else {
        setError(result.message || 'Invalid email or password');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An error occurred during login');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('peerbros_admin_auth');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 border border-white/10 p-8 rounded-2xl max-w-md w-full backdrop-blur-xl"
        >
          <h1 className="text-2xl font-bold text-white mb-6 text-center">Admin Access</h1>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin Email"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-white/30"
              />
            </div>
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-white/30"
              />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button 
              type="submit"
              disabled={isSubmitting}
              className="bg-white text-black font-semibold py-3 rounded-xl hover:bg-white/90 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Verifying...' : 'Unlock Dashboard'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-white/20">
      {/* Admin Navbar */}
      <nav className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="text-xl font-bold tracking-tight">PeerBros <span className="text-white/40 font-normal">| Admin</span></span>
            <div className="hidden sm:flex gap-1 ml-4 border-l border-white/10 pl-6">
              <button
                onClick={() => setActiveTab('leads')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'leads' ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
              >
                Leads
              </button>
              <button
                onClick={() => setActiveTab('bans')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'bans' ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
              >
                Banned IPs
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'settings' ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
              >
                Settings
              </button>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="text-sm text-white/60 hover:text-white transition-colors"
          >
            Log Out
          </button>
        </div>
      </nav>

      {/* Mobile Tabs */}
      <div className="sm:hidden flex border-b border-white/10 bg-[#0a0a0a]">
        <button
          onClick={() => setActiveTab('leads')}
          className={`flex-1 py-3 text-sm font-medium ${activeTab === 'leads' ? 'text-white border-b-2 border-white' : 'text-white/60'}`}
        >
          Leads
        </button>
        <button
          onClick={() => setActiveTab('bans')}
          className={`flex-1 py-3 text-sm font-medium ${activeTab === 'bans' ? 'text-white border-b-2 border-white' : 'text-white/60'}`}
        >
          Banned IPs
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex-1 py-3 text-sm font-medium ${activeTab === 'settings' ? 'text-white border-b-2 border-white' : 'text-white/60'}`}
        >
          Settings
        </button>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'leads' ? (
          <AdminDashboard />
        ) : activeTab === 'bans' ? (
          <AdminBlockedIps currentAdminEmail={localStorage.getItem('peerbros_admin_auth')} />
        ) : (
          <AdminSettings currentAdminEmail={localStorage.getItem('peerbros_admin_auth')} />
        )}
      </main>
    </div>
  );
}
