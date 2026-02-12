import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import {
    Clock,
    Calendar as CalendarIcon,
    CheckCircle2,
    AlertCircle,
    Zap,
    Plus,
    ChevronRight,
    Search
} from 'lucide-react';
import { format, isToday, isFuture, isPast } from 'date-fns';
import { notificationService } from '../utils/notifications';

const StatCard = ({ label, value, icon: Icon, color }) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-soft border border-slate-100 dark:border-slate-700 card-hover">
        <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-2xl ${color}`}>
                <Icon className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold dark:text-white">{value}</span>
        </div>
        <p className="text-slate-500 text-sm font-medium">{label}</p>
    </div>
);

const MemorySmallCard = ({ memory }) => (
    <div className="flex items-center gap-4 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 hover:border-primary-200 transition-all group">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 ${memory.priority === 'High' ? 'bg-red-50 text-red-600' :
            memory.priority === 'Medium' ? 'bg-amber-50 text-amber-600' :
                'bg-blue-50 text-blue-600'
            }`}>
            {memory.emotion.split(' ')[1] || '✨'}
        </div>
        <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-slate-800 dark:text-white truncate">{memory.title}</h4>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                <Clock className="w-3 h-3" />
                <span>{format(new Date(memory.dateTime), 'h:mm a')}</span>
                <span className="mx-1">•</span>
                <span>{memory.category}</span>
            </div>
        </div>
        <Link to={`/edit/${memory._id}`} className="p-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <ChevronRight className="w-5 h-5 text-slate-400" />
        </Link>
    </div>
);

const Dashboard = () => {
    const { user } = useAuth();
    const [memories, setMemories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [permissionStatus, setPermissionStatus] = useState(Notification.permission);

    useEffect(() => {
        const fetchMemories = async () => {
            try {
                const res = await api.get('/memories');
                setMemories(res.data);
                notificationService.syncReminders(res.data);
            } catch (err) {
                console.error('Failed to fetch memories', err);
            } finally {
                setLoading(false);
            }
        };
        fetchMemories();
    }, []);

    const todayMemories = memories.filter(m => isToday(new Date(m.dateTime)));
    const upcomingMemories = memories.filter(m => isFuture(new Date(m.dateTime)) && !isToday(new Date(m.dateTime)));

    const stats = [
        { label: 'Total Memories', value: memories.length, icon: Zap, color: 'bg-primary-50 text-primary-600' },
        { label: 'Completed Tasks', value: memories.filter(m => m.isCompleted).length, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
        { label: 'Pending Reminders', value: memories.filter(m => !m.isCompleted).length, icon: AlertCircle, color: 'bg-amber-50 text-amber-600' },
    ];

    return (
        <div className="p-6 md:p-8 space-y-8 animate-in fade-in duration-500">
            {/* Permission & Diagnostic Warning */}
            <div className="space-y-4">
                {permissionStatus !== 'granted' && (
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4 rounded-3xl flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 text-amber-800 dark:text-amber-400">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            <p className="text-sm font-medium">Browser notifications are not enabled. You won't receive memory reminders.</p>
                        </div>
                        <button
                            onClick={async () => {
                                const granted = await notificationService.requestPermission();
                                if (granted) setPermissionStatus('granted');
                            }}
                            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-all"
                        >
                            Enable Now
                        </button>
                    </div>
                )}

                <div className="bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-900/30 p-4 rounded-3xl flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-primary-700 dark:text-primary-400">
                        <Zap className="w-4 h-4 shrink-0 animate-pulse text-yellow-500" />
                        <div>
                            <p className="text-sm font-bold">
                                {notificationService.reminders?.size || 0} active timers.
                            </p>
                            <p className="text-[10px] opacity-60 uppercase tracking-wider">
                                Heartbeat Active 💓 (Checks every 10s)
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => notificationService.instantTest()}
                        className="px-4 py-2 bg-white dark:bg-slate-800 text-primary-600 border border-primary-200 dark:border-primary-800 text-xs font-bold rounded-xl hover:bg-primary-50 transition-all shadow-sm"
                    >
                        Test Browser Alert 🔔
                    </button>
                </div>
            </div>

            {/* Welcome Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                        Hello, {user?.name.split(' ')[0]} 👋
                    </h1>
                    <p className="text-slate-500 mt-1">Here's what's happening in your second brain today.</p>
                </div>
                <Link
                    to="/add"
                    className="flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-3.5 rounded-2xl font-bold shadow-lg shadow-primary-200 transition-all hover:scale-[1.02] active:scale-95"
                >
                    <Plus className="w-5 h-5" />
                    Add New Memory
                </Link>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat, i) => <StatCard key={i} {...stat} />)}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Today's Section */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <Clock className="w-5 h-5 text-primary-600" />
                            Today's Schedule
                        </h2>
                        <span className="text-sm font-medium text-primary-600 bg-primary-50 px-3 py-1 rounded-full capitalize">
                            {format(new Date(), 'EEEE, MMM do')}
                        </span>
                    </div>

                    <div className="space-y-4">
                        {todayMemories.length > 0 ? (
                            todayMemories.map(m => <MemorySmallCard key={m._id} memory={m} />)
                        ) : (
                            <div className="bg-white dark:bg-slate-800 p-12 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 text-center">
                                <p className="text-slate-400">No memories scheduled for today.</p>
                                <Link to="/add" className="text-primary-600 font-semibold mt-2 inline-block">Create one now</Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Upcoming Section */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <CalendarIcon className="w-5 h-5 text-secondary-600" />
                        Upcoming
                    </h2>
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-soft border border-slate-100 dark:border-slate-700 space-y-4">
                        {upcomingMemories.slice(0, 5).map(m => (
                            <div key={m._id} className="flex gap-4 border-b border-slate-50 dark:border-slate-700 pb-4 last:border-0 last:pb-0">
                                <div className="text-center min-w-[45px]">
                                    <p className="text-xs font-bold text-primary-600 uppercase">{format(new Date(m.dateTime), 'MMM')}</p>
                                    <p className="text-lg font-bold text-slate-800 dark:text-white leading-none">{format(new Date(m.dateTime), 'dd')}</p>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{m.title}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">{m.category}</p>
                                </div>
                            </div>
                        ))}
                        {upcomingMemories.length === 0 && (
                            <p className="text-slate-400 text-sm italic py-4">No upcoming events found.</p>
                        )}
                        {upcomingMemories.length > 5 && (
                            <Link to="/memories" className="block text-center text-sm font-bold text-primary-600 pt-2">View all memories</Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
