import React, { useState, useEffect } from 'react';
import {
    Moon,
    Sun,
    Bell,
    Volume2,
    Shield,
    Eye,
    EyeOff,
    Save,
    VolumeX,
    Laptop
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const Settings = () => {
    const { user } = useAuth();
    const [darkMode, setDarkMode] = useState(document.body.classList.contains('dark'));
    const [settings, setSettings] = useState({
        reminderSound: user?.settings?.reminderSound ?? true,
        notificationsEnabled: user?.settings?.notificationsEnabled ?? true,
        privateNotesVisible: false
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (darkMode) {
            document.body.classList.add('dark');
        } else {
            document.body.classList.remove('dark');
        }
    }, [darkMode]);

    const handleToggle = (key) => {
        setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const saveSettings = async () => {
        setSaving(true);
        try {
            await api.put('/auth/me', { settings });
            // Show success toast or something (omitted for simplicity)
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const SettingRow = ({ icon: Icon, title, description, active, onToggle, color }) => (
        <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 transition-all hover:bg-slate-50 dark:hover:bg-slate-700/50 group">
            <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${color}`}>
                    <Icon className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="font-bold text-slate-800 dark:text-white">{title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
                </div>
            </div>
            <button
                onClick={onToggle}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all ${active ? 'bg-primary-600' : 'bg-slate-200 dark:bg-slate-700'}`}
            >
                <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${active ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
        </div>
    );

    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto animate-in fade-in duration-500">
            <div className="mb-10">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Settings</h1>
                <p className="text-slate-500 mt-1">Customize your experience and manage privacy</p>
            </div>

            <div className="space-y-8">
                {/* Appearance Section */}
                <section className="space-y-4">
                    <h2 className="text-sm font-bold border-b border-slate-100 dark:border-slate-800 pb-2 text-slate-400 uppercase tracking-widest">Appearance</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <SettingRow
                            icon={darkMode ? Moon : Sun}
                            title="Dark Mode"
                            description="Toggle between light and dark themes"
                            active={darkMode}
                            onToggle={() => setDarkMode(!darkMode)}
                            color={darkMode ? 'bg-slate-900 text-amber-400' : 'bg-amber-50 text-amber-600'}
                        />
                        <SettingRow
                            icon={Laptop}
                            title="System Sync"
                            description="Adopt system theme automatically"
                            active={false}
                            onToggle={() => { }}
                            color="bg-slate-50 text-slate-600"
                        />
                    </div>
                </section>

                {/* Notifications Section */}
                <section className="space-y-4">
                    <h2 className="text-sm font-bold border-b border-slate-100 dark:border-slate-800 pb-2 text-slate-400 uppercase tracking-widest">Notifications</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <SettingRow
                            icon={Bell}
                            title="Push Notifications"
                            description="Receive timely task reminders"
                            active={settings.notificationsEnabled}
                            onToggle={() => handleToggle('notificationsEnabled')}
                            color="bg-primary-50 text-primary-600"
                        />
                        <SettingRow
                            icon={settings.reminderSound ? Volume2 : VolumeX}
                            title="Reminder Sounds"
                            description="Play sound when alerts trigger"
                            active={settings.reminderSound}
                            onToggle={() => handleToggle('reminderSound')}
                            color="bg-secondary-50 text-secondary-600"
                        />
                    </div>
                </section>

                {/* Privacy Section */}
                <section className="space-y-4">
                    <h2 className="text-sm font-bold border-b border-slate-100 dark:border-slate-800 pb-2 text-slate-400 uppercase tracking-widest">Security & Privacy</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <SettingRow
                            icon={Shield}
                            title="Private Notes"
                            description="Enable extra verification for secrets"
                            active={true}
                            onToggle={() => { }}
                            color="bg-emerald-50 text-emerald-600"
                        />
                        <SettingRow
                            icon={settings.privateNotesVisible ? EyeOff : Eye}
                            title="Hide Private Content"
                            description="Obfuscate sensitive data in lists"
                            active={settings.privateNotesVisible}
                            onToggle={() => handleToggle('privateNotesVisible')}
                            color="bg-red-50 text-red-600"
                        />
                    </div>
                </section>

                <div className="pt-6 flex justify-end">
                    <button
                        onClick={saveSettings}
                        disabled={saving}
                        className="flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-3.5 rounded-2xl font-bold shadow-soft hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-70"
                    >
                        {saving ? <span className="w-5 h-5 border-2 border-white border-t-transparent animate-spin rounded-full"></span> : <Save className="w-5 h-5" />}
                        Save All Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Settings;
