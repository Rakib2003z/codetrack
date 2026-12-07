import React, { useState } from 'react';
import { Settings, Shield, Bell, Moon, Sun, RefreshCw, LogOut } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { updateUserSettings } from '../api/authApi';

export const SettingsPage = () => {
  const { user, updateUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [emailDigest, setEmailDigest] = useState(user?.emailDigestEnabled ?? true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSaveSettings = async () => {
    setSaving(true);
    setMessage('');
    try {
      const response = await updateUserSettings({
        emailDigestEnabled: emailDigest,
        theme,
      });
      updateUser(response.user);
      setMessage('Settings updated successfully!');
    } catch (_err) {
      setMessage('Failed to update settings.');
    } finally {
      setSaving(false);
    }
  };

  const codeforcesHandle = user?.handles?.find((h) => h.platform === 'codeforces');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar isOpen={true} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto w-full">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">Account Settings</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Manage your connected handles, preferences, and notifications.</p>
          </div>

          {message && (
            <div className="p-3 bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-400 text-xs rounded-xl font-medium">
              {message}
            </div>
          )}

          {/* Connected Handles */}
          <Card title="Connected Handles" subtitle="Online judge accounts linked to your CodeTrack profile">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3.5 bg-slate-100/80 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-600/10 dark:bg-blue-600/20 text-blue-700 dark:text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-500/30">
                    CF
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-200">
                      Codeforces {codeforcesHandle ? `@${codeforcesHandle.handle}` : '(Not linked)'}
                    </h4>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {codeforcesHandle?.verified ? 'Verified & active' : 'Not verified'}
                    </span>
                  </div>
                </div>

                <Badge variant={codeforcesHandle?.verified ? 'success' : 'warning'}>
                  {codeforcesHandle?.verified ? 'VERIFIED' : 'UNLINKED'}
                </Badge>
              </div>
            </div>
          </Card>

          {/* Preferences */}
          <Card title="App Preferences" subtitle="Customize dark/light theme and email digest settings">
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    {theme === 'dark' ? <Moon className="w-4 h-4 text-purple-500 dark:text-purple-400" /> : <Sun className="w-4 h-4 text-amber-500 dark:text-amber-400" />}
                    <span>Interface Theme</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Toggle between dark mode and light mode</p>
                </div>
                <Button variant="secondary" size="sm" onClick={toggleTheme}>
                  Current: {theme.toUpperCase()}
                </Button>
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <Bell className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>Weekly Progress Email Digest</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Receive a summary email of your rating growth every Monday</p>
                </div>
                <input
                  type="checkbox"
                  checked={emailDigest}
                  onChange={(e) => setEmailDigest(e.target.checked)}
                  className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                />
              </div>

              <div className="pt-2">
                <Button onClick={handleSaveSettings} isLoading={saving}>
                  Save Preferences
                </Button>
              </div>
            </div>
          </Card>

          {/* Account Actions */}
          <Card title="Account Actions">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Sign Out</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Log out of your CodeTrack session on this device</p>
              </div>
              <Button variant="danger" size="sm" onClick={logout}>
                <LogOut className="w-4 h-4 mr-1.5" />
                Sign Out
              </Button>
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
};

export default SettingsPage;
