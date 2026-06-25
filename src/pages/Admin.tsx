import React, { useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { initAuth, googleSignIn, logout, getAccessToken } from '../lib/googleAuth';
import { updateProfileAdmin, updatePortfolioAdmin, getWebsiteData, initializeSpreadsheetTabs } from '../lib/sheets';
import { getAppConfig, saveAppConfig, AppConfig } from '../lib/config';
import { ProfileData, PortfolioItem } from '../types';
import { LogOut, Save, RefreshCw, AlertCircle, Database, User, FolderGit2, Settings } from 'lucide-react';
import { motion } from 'motion/react';

export function Admin() {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{text: string, type: 'info'|'success'|'error'} | null>(null);

  // Data state
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [appConfig, setAppConfig] = useState<AppConfig>(getAppConfig());

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setUser(user);
        setNeedsAuth(false);
        fetchAdminData();
      },
      () => {
        setUser(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    // PENTING: Untuk mencegah pemblokiran popup di iframe Google AI Studio, 
    // pemanggilan googleSignIn() harus dilakukan sebelum state React diperbarui.
    const loginPromise = googleSignIn();
    
    setIsLoggingIn(true);
    setMessage(null);
    try {
      const result = await loginPromise;
      if (result) {
        setUser(result.user);
        setNeedsAuth(false);
        await fetchAdminData();
      }
    } catch (err: any) {
      console.error('Login failed:', err);
      // Jangan tampilkan error jika user hanya menutup popup
      if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
        setMessage({ type: 'error', text: 'Login gagal. Pastikan browser tidak memblokir popup. Error: ' + err.message });
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setProfile(null);
    setPortfolio([]);
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const data = await getWebsiteData();
      // Even if fallback, we set it so admin can see and edit the defaults
      setProfile(data.profile);
      setPortfolio(data.portfolio);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to load data from spreadsheet.' });
    } finally {
      setLoading(false);
    }
  };

  const handleInitializeSheet = async () => {
    if (!window.confirm("This will create 'Profile' and 'Portfolio' tabs in your Google Sheet if they don't exist. Continue?")) return;
    setLoading(true);
    try {
      await initializeSpreadsheetTabs();
      setMessage({ type: 'success', text: 'Spreadsheet initialized successfully! Refreshing data...' });
      await fetchAdminData();
    } catch (err: any) {
      setMessage({ type: 'error', text: `Init failed: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setLoading(true);
    try {
      await updateProfileAdmin(profile);
      setMessage({ type: 'success', text: 'Profile saved successfully!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: `Save failed: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  const handleSavePortfolio = async () => {
    setLoading(true);
    try {
      await updatePortfolioAdmin(portfolio);
      setMessage({ type: 'success', text: 'Portfolio saved successfully!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: `Save failed: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAppConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveAppConfig(appConfig);
    setMessage({ type: 'success', text: 'Konfigurasi spreadsheet berhasil disimpan!' });
    // Refetch with new config
    fetchAdminData();
  };

  const addPortfolioItem = () => {
    setPortfolio([...portfolio, {
      id: crypto.randomUUID().split('-')[0],
      title: 'New Project',
      description: '',
      imageUrl: '',
      projectUrl: '',
      techStack: 'React, Tailwind'
    }]);
  };

  const updatePortfolioField = (index: number, field: keyof PortfolioItem, value: string) => {
    const newPort = [...portfolio];
    newPort[index] = { ...newPort[index], [field]: value };
    setPortfolio(newPort);
  };

  const removePortfolioItem = (index: number) => {
    if(!window.confirm("Remove this item?")) return;
    const newPort = [...portfolio];
    newPort.splice(index, 1);
    setPortfolio(newPort);
  };


  if (needsAuth) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex flex-col justify-center items-center bg-slate-950 px-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900 max-w-md w-full rounded-3xl shadow-xl overflow-hidden border border-slate-800"
        >
          <div className="px-6 py-8 text-center border-b border-slate-800 bg-slate-900">
            <h2 className="text-2xl font-bold text-slate-100 mb-2">Admin Panel</h2>
            <p className="text-slate-400 text-sm">Sign in to manage your portfolio and profile configuration</p>
          </div>
          
          <div className="p-8">
            {message && (
              <div className="mb-6 p-3 rounded-lg bg-red-500/10 text-red-400 text-sm flex gap-2 items-center border border-red-500/20">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {message.text}
              </div>
            )}
            
            <button
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-slate-700 rounded-xl shadow-sm bg-slate-800 text-sm font-medium text-slate-200 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
                <path d="M1 1h22v22H1z" fill="none" />
              </svg>
              {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
            </button>
            <p className="mt-6 text-xs text-center text-slate-500">
              Uses OAuth scopes for Google Sheets API to read/write the configured database.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Admin Dashboard</h1>
            <p className="text-slate-400 text-sm break-all">Signed in as {user?.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleInitializeSheet}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 border border-slate-700 shadow-sm text-sm font-medium rounded-xl text-slate-200 bg-slate-800 hover:bg-slate-700 focus:outline-none"
            >
              <Database className="h-4 w-4" />
              Init Sheet Tabs
            </button>
            <button 
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-xl text-red-100 bg-red-900/50 hover:bg-red-900/80 focus:outline-none"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>

        {message && (
          <div className={`p-4 rounded-xl flex items-center gap-3 border ${
            message.type === 'error' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
            message.type === 'success' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
            'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
          }`}>
            <AlertCircle className="h-5 w-5" />
            <span className="font-medium text-sm">{message.text}</span>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">

          {/* Configuration Editor */}
          <div className="lg:col-span-3 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-100 mb-6 flex items-center gap-2">
              <Settings className="h-5 w-5 text-indigo-400" />
              Spreadsheet Configuration
            </h2>
            <form onSubmit={handleSaveAppConfig} className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Spreadsheet ID</label>
                <input
                  type="text"
                  value={appConfig.spreadsheetId}
                  onChange={e => setAppConfig({...appConfig, spreadsheetId: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-700 rounded-xl shadow-sm bg-slate-800 text-slate-200 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Profile Sheet Name</label>
                <input
                  type="text"
                  value={appConfig.profileSheet}
                  onChange={e => setAppConfig({...appConfig, profileSheet: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-700 rounded-xl shadow-sm bg-slate-800 text-slate-200 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Portfolio Sheet Name</label>
                <input
                  type="text"
                  value={appConfig.portfolioSheet}
                  onChange={e => setAppConfig({...appConfig, portfolioSheet: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-700 rounded-xl shadow-sm bg-slate-800 text-slate-200 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  required
                />
              </div>
              <div className="md:col-span-3 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex justify-center items-center gap-2 px-6 py-2 border border-transparent shadow-sm text-sm font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none transition-colors"
                >
                  <Save className="h-4 w-4" />
                  Save Configuration
                </button>
              </div>
            </form>
          </div>
          
          {/* Profile Editor */}
          <div className="lg:col-span-1 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-100 mb-6 flex items-center gap-2">
              <User className="h-5 w-5 text-indigo-400" />
              Profile Details
            </h2>
            
            {profile ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                {Object.keys(profile).map((key) => {
                  const field = key as keyof ProfileData;
                  return (
                    <div key={field}>
                      <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
                        {field}
                      </label>
                      {field === 'about' ? (
                        <textarea
                          rows={4}
                          value={profile[field]}
                          onChange={e => setProfile({...profile, [field]: e.target.value})}
                          className="w-full px-3 py-2 border border-slate-700 rounded-xl shadow-sm bg-slate-800 text-slate-200 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      ) : (
                        <input
                          type="text"
                          value={profile[field]}
                          onChange={e => setProfile({...profile, [field]: e.target.value})}
                          className="w-full px-3 py-2 border border-slate-700 rounded-xl shadow-sm bg-slate-800 text-slate-200 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      )}
                    </div>
                  );
                })}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-4 inline-flex justify-center items-center gap-2 px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none transition-colors"
                >
                  {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Profile
                </button>
              </form>
            ) : (
              <div className="animate-pulse flex flex-col gap-4">
                {[1,2,3,4].map(i => <div key={i} className="h-10 bg-slate-800 rounded-xl"></div>)}
              </div>
            )}
          </div>

          {/* Portfolio Editor */}
          <div className="lg:col-span-2 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-sm">
             <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                <FolderGit2 className="h-5 w-5 text-indigo-400" />
                Portfolio Projects
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={addPortfolioItem}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-3 py-1.5 border border-slate-700 shadow-sm text-sm font-medium rounded-xl text-slate-300 bg-slate-800 hover:bg-slate-700 focus:outline-none transition-colors"
                >
                  Add Project
                </button>
                <button
                  onClick={handleSavePortfolio}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-3 py-1.5 border border-transparent shadow-sm text-sm font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none transition-colors"
                >
                  <Save className="h-4 w-4" /> Save
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {portfolio.map((item, idx) => (
                <div key={idx} className="p-5 border border-slate-800 rounded-2xl bg-slate-800/50 relative group">
                  <button 
                    onClick={() => removePortfolioItem(idx)}
                    className="absolute top-4 right-4 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove item"
                  >
                    × Remove
                  </button>
                  <div className="grid lg:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Title</label>
                      <input type="text" value={item.title} onChange={e => updatePortfolioField(idx, 'title', e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900 text-slate-200 sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Image URL</label>
                      <input type="text" value={item.imageUrl} onChange={e => updatePortfolioField(idx, 'imageUrl', e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900 text-slate-200 sm:text-sm" />
                    </div>
                    <div className="lg:col-span-2">
                      <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Description</label>
                      <textarea rows={2} value={item.description} onChange={e => updatePortfolioField(idx, 'description', e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900 text-slate-200 sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Project Link URL</label>
                      <input type="text" value={item.projectUrl} onChange={e => updatePortfolioField(idx, 'projectUrl', e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900 text-slate-200 sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Tech Stack (comma separated)</label>
                      <input type="text" value={item.techStack} onChange={e => updatePortfolioField(idx, 'techStack', e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900 text-slate-200 sm:text-sm" />
                    </div>
                  </div>
                </div>
              ))}
              {portfolio.length === 0 && (
                <div className="text-center py-10 text-slate-500">No projects added yet.</div>
              )}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
