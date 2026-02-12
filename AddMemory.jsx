import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import {
    Calendar,
    Type,
    AlignLeft,
    Tag,
    Flag,
    Smile,
    Save,
    X,
    Loader2,
    Lock,
    Unlock,
    Mic,
    MicOff
} from 'lucide-react';
import useVoiceInput from '../hooks/useVoiceInput';
import { getSmartSuggestions } from '../utils/aiSuggestions';
import { Sparkles } from 'lucide-react';
import { notificationService } from '../utils/notifications';

const AddMemory = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const getLocalISOString = () => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 16);
    };

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        dateTime: getLocalISOString(),
        category: 'Personal',
        priority: 'Medium',
        emotion: 'Happy 😄',
        isPrivate: false
    });

    const { isListening, startListening, support } = useVoiceInput((transcript) => {
        setFormData(prev => ({ ...prev, title: prev.title ? `${prev.title} ${transcript}` : transcript }));
    });

    const [suggestions, setSuggestions] = useState([]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (formData.title.length > 5 || formData.description.length > 10) {
                const results = getSmartSuggestions(formData.title, formData.description);
                setSuggestions(results);
            } else {
                setSuggestions([]);
            }
        }, 800);
        return () => clearTimeout(timer);
    }, [formData.title, formData.description]);

    const applySuggestion = (sug) => {
        if (sug.type === 'Category') setFormData(prev => ({ ...prev, category: sug.value }));
        if (sug.type === 'Priority') setFormData(prev => ({ ...prev, priority: sug.value }));
        if (sug.type === 'Emotion') setFormData(prev => ({ ...prev, emotion: sug.value }));
        if (sug.type === 'Time') {
            const date = formData.dateTime.split('T')[0];
            setFormData(prev => ({ ...prev, dateTime: `${date}T${sug.value}` }));
        }
        setSuggestions(prev => prev.filter(s => s !== sug));
    };

    // Removed auto-request on mount as it needs a user gesture
    // It will be requested when the user clicks "Save" or "Update"

    useEffect(() => {
        if (id) {
            const fetchMemory = async () => {
                try {
                    const res = await api.get(`/memories/${id}`); // Optimized: fetch specific memory
                    const memory = res.data;
                    if (memory) {
                        setFormData({
                            ...memory,
                            dateTime: new Date(memory.dateTime).toISOString().slice(0, 16).replace('Z', '')
                        });
                    }
                } catch (err) {
                    console.error('Failed to fetch memory', err);
                }
            };
            fetchMemory();
        }
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Request permission on user gesture (click)
        const hasPermission = await notificationService.requestPermission();
        if (!hasPermission) {
            console.warn('[AddMemory] Notification permission NOT granted. Reminders may not appear.');
        }

        setLoading(true);
        try {
            let savedMemory;
            if (id) {
                const res = await api.put(`/memories/${id}`, formData);
                savedMemory = res.data;
            } else {
                const res = await api.post('/memories', formData);
                savedMemory = res.data;
            }

            // Schedule notification after successful save
            notificationService.scheduleReminder(
                savedMemory._id,
                savedMemory.title,
                savedMemory.description || 'Reminder from your Second Brain',
                savedMemory.dateTime
            );

            navigate('/');
        } catch (err) {
            console.error('Failed to save memory', err);
        } finally {
            setLoading(false);
        }
    };

    const categories = ['Personal', 'Study', 'Work', 'Health'];
    const priorities = ['High', 'Medium', 'Low'];
    const emotions = ['Happy 😄', 'Important ⚠️', 'Urgent 🔥'];

    return (
        <div className="max-w-4xl mx-auto p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                        {id ? 'Edit Memory' : 'Add New Memory'}
                    </h1>
                    <p className="text-slate-500 mt-1">Capture a thought, task, or special moment</p>
                </div>
                <button
                    onClick={() => navigate(-1)}
                    className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-soft"
                >
                    <X className="w-6 h-6 text-slate-500" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-soft border border-slate-100 dark:border-slate-700">
                        <div className="space-y-4">
                            <div>
                                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    <Type className="w-4 h-4 text-primary-500" /> Title
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        required
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full pl-4 pr-12 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:text-white transition-all"
                                        placeholder="What's on your mind?"
                                    />
                                    {support && (
                                        <button
                                            type="button"
                                            onClick={startListening}
                                            className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:text-primary-600'}`}
                                        >
                                            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {suggestions.length > 0 && (
                                <div className="space-y-3 animate-in fade-in zoom-in duration-300">
                                    <p className="text-xs font-bold text-primary-600 flex items-center gap-1.5 uppercase tracking-wider">
                                        <Sparkles className="w-3 h-3" /> AI Suggestions
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {suggestions.map((sug, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => applySuggestion(sug)}
                                                className="text-[10px] md:text-xs bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 px-3 py-1.5 rounded-lg border border-primary-100 dark:border-primary-800 hover:bg-primary-100 transition-all flex items-center gap-1.5"
                                            >
                                                Set {sug.type} to <span className="font-bold">{sug.value}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    <AlignLeft className="w-4 h-4 text-primary-500" /> Description
                                </label>
                                <textarea
                                    rows="4"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:text-white transition-all resize-none"
                                    placeholder="Add more details..."
                                />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-soft border border-slate-100 dark:border-slate-700">
                        <div className="space-y-4">
                            <div>
                                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    <Calendar className="w-4 h-4 text-primary-500" /> Date & Time
                                </label>
                                <input
                                    type="datetime-local"
                                    required
                                    value={formData.dateTime}
                                    onChange={(e) => setFormData({ ...formData, dateTime: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:text-white transition-all"
                                />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700">
                                <div className="flex items-center gap-3">
                                    {formData.isPrivate ? <Lock className="w-5 h-5 text-amber-500" /> : <Unlock className="w-5 h-5 text-slate-400" />}
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800 dark:text-white">Private Memory</p>
                                        <p className="text-xs text-slate-500">Only accessible with extra verification</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, isPrivate: !formData.isPrivate })}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.isPrivate ? 'bg-primary-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.isPrivate ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-soft border border-slate-100 dark:border-slate-700">
                        <div className="space-y-6">
                            <div>
                                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                                    <Tag className="w-4 h-4 text-primary-500" /> Category
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    {categories.map((cat) => (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, category: cat })}
                                            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${formData.category === cat
                                                ? 'bg-primary-600 text-white shadow-lg shadow-primary-200'
                                                : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                                                }`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                                    <Flag className="w-4 h-4 text-primary-500" /> Priority
                                </label>
                                <div className="flex gap-3">
                                    {priorities.map((prio) => (
                                        <button
                                            key={prio}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, priority: prio })}
                                            className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${formData.priority === prio
                                                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-lg'
                                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                                                }`}
                                        >
                                            {prio}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                                    <Smile className="w-4 h-4 text-primary-500" /> Emotion Tag
                                </label>
                                <div className="flex flex-wrap gap-3">
                                    {emotions.map((emo) => (
                                        <button
                                            key={emo}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, emotion: emo })}
                                            className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${formData.emotion === emo
                                                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 border-primary-200 dark:border-primary-800'
                                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                                                }`}
                                        >
                                            {emo}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-3xl shadow-lg shadow-primary-200 flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-70 mt-4"
                    >
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                            <>
                                <Save className="w-6 h-6" />
                                <span className="text-lg">{id ? 'Update Memory' : 'Save Memory'}</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddMemory;
