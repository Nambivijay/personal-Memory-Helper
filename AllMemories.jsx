import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import {
    Search,
    Filter,
    Trash2,
    Edit3,
    Calendar,
    Clock,
    MoreVertical,
    CheckCircle2,
    Circle
} from 'lucide-react';
import { format } from 'date-fns';

const AllMemories = () => {
    const [memories, setMemories] = useState([]);
    const [filteredMemories, setFilteredMemories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filters, setFilters] = useState({
        category: 'All',
        priority: 'All'
    });
    const [deleteModal, setDeleteModal] = useState(null);

    useEffect(() => {
        fetchMemories();
    }, []);

    useEffect(() => {
        let result = memories.filter(m =>
            m.title.toLowerCase().includes(search.toLowerCase()) ||
            m.description.toLowerCase().includes(search.toLowerCase())
        );

        if (filters.category !== 'All') {
            result = result.filter(m => m.category === filters.category);
        }

        if (filters.priority !== 'All') {
            result = result.filter(m => m.priority === filters.priority);
        }

        setFilteredMemories(result);
    }, [search, filters, memories]);

    const fetchMemories = async () => {
        try {
            const res = await api.get('/memories');
            setMemories(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/memories/${id}`);
            setMemories(memories.filter(m => m._id !== id));
            setDeleteModal(null);
        } catch (err) {
            console.error(err);
        }
    };

    const toggleComplete = async (id) => {
        try {
            const res = await api.patch(`/memories/${id}/toggle`);
            setMemories(memories.map(m => m._id === id ? res.data : m));
        } catch (err) {
            console.error(err);
        }
    };

    const categories = ['All', 'Personal', 'Study', 'Work', 'Health'];
    const priorities = ['All', 'High', 'Medium', 'Low'];

    return (
        <div className="p-6 md:p-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">All Memories</h1>
                    <p className="text-slate-500 mt-1">Explore and manage your stored knowledge</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 flex-1 max-w-2xl">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search memories..."
                            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-soft focus:ring-2 focus:ring-primary-500/20 transition-all dark:text-white"
                        />
                    </div>
                    <div className="flex gap-2">
                        <select
                            value={filters.category}
                            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                            className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-soft text-sm font-medium focus:ring-2 focus:ring-primary-500/20 dark:text-white outline-none"
                        >
                            {categories.map(c => <option key={c} value={c}>{c === 'All' ? 'Category: All' : c}</option>)}
                        </select>
                        <select
                            value={filters.priority}
                            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                            className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-soft text-sm font-medium focus:ring-2 focus:ring-primary-500/20 dark:text-white outline-none"
                        >
                            {priorities.map(p => <option key={p} value={p}>{p === 'All' ? 'Priority: All' : p}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            ) : filteredMemories.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredMemories.map((memory) => (
                        <div
                            key={memory._id}
                            className={`group relative bg-white dark:bg-slate-800 rounded-3xl border ${memory.isCompleted ? 'border-emerald-100 dark:border-emerald-900/30' : 'border-slate-100 dark:border-slate-700'} shadow-soft p-6 card-hover flex flex-col`}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${memory.priority === 'High' ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' :
                                        memory.priority === 'Medium' ? 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400' :
                                            'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                                    }`}>
                                    {memory.priority} Priority
                                </div>
                                <button
                                    onClick={() => toggleComplete(memory._id)}
                                    className={`p-1.5 rounded-lg transition-colors ${memory.isCompleted ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' : 'text-slate-300 hover:text-primary-600'}`}
                                >
                                    {memory.isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                                </button>
                            </div>

                            <h3 className={`text-lg font-bold text-slate-800 dark:text-white mb-2 ${memory.isCompleted ? 'line-through text-slate-400' : ''}`}>
                                {memory.title}
                            </h3>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 flex-1 line-clamp-3">
                                {memory.description}
                            </p>

                            <div className="space-y-3 pt-4 border-t border-slate-50 dark:border-slate-700">
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span>{format(new Date(memory.dateTime), 'MMM dd, yyyy')}</span>
                                    <Clock className="w-3.5 h-3.5 ml-2" />
                                    <span>{format(new Date(memory.dateTime), 'h:mm a')}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-900 px-2 py-1 rounded-md">
                                        {memory.category}
                                    </span>
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Link
                                            to={`/edit/${memory._id}`}
                                            className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-xl transition-all"
                                        >
                                            <Edit3 className="w-4 h-4" />
                                        </Link>
                                        <button
                                            onClick={() => setDeleteModal(memory._id)}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
                    <p className="text-slate-400">No memories match your selection.</p>
                    <button onClick={() => { setSearch(''); setFilters({ category: 'All', priority: 'All' }) }} className="text-primary-600 font-bold mt-2">Clear all filters</button>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-premium max-w-sm w-full p-8 animate-in zoom-in-95 duration-200">
                        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Trash2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold text-center text-slate-900 dark:text-white mb-2">Delete Memory?</h3>
                        <p className="text-slate-500 text-center text-sm mb-8">This action cannot be undone. Are you sure you want to remove this memory?</p>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setDeleteModal(null)}
                                className="flex-1 py-3 font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-2xl transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleDelete(deleteModal)}
                                className="flex-1 py-3 font-bold bg-red-600 text-white rounded-2xl shadow-lg shadow-red-200 hover:bg-red-700 transition-all"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AllMemories;
