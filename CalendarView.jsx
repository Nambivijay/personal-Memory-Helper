import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import {
    ChevronLeft,
    ChevronRight,
    Calendar as CalendarIcon,
    Clock,
    Plus,
    LayoutGrid,
    History
} from 'lucide-react';
import {
    format,
    addMonths,
    subMonths,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    isSameMonth,
    isSameDay,
    addDays,
    isToday,
    isPast,
    isFuture
} from 'date-fns';

const CalendarView = () => {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [memories, setMemories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('calendar'); // 'calendar' or 'timeline'

    useEffect(() => {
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
        fetchMemories();
    }, []);

    const renderHeader = () => (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Timeline & Calendar</h1>
                <p className="text-slate-500 mt-1">Plan your upcoming events and review the past</p>
            </div>

            <div className="flex bg-white dark:bg-slate-800 p-1.5 rounded-2xl shadow-soft border border-slate-100 dark:border-slate-700">
                <button
                    onClick={() => setView('calendar')}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${view === 'calendar' ? 'bg-primary-600 text-white' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                >
                    <CalendarIcon className="w-5 h-5" /> Calendar
                </button>
                <button
                    onClick={() => setView('timeline')}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${view === 'timeline' ? 'bg-primary-600 text-white' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                >
                    <History className="w-5 h-5" /> Timeline
                </button>
            </div>
        </div>
    );

    const renderCalendar = () => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);

        const rows = [];
        let days = [];
        let day = startDate;
        let formattedDate = "";

        while (day <= endDate) {
            for (let i = 0; i < 7; i++) {
                formattedDate = format(day, "d");
                const cloneDay = day;
                const hasMemory = memories.some(m => isSameDay(new Date(m.dateTime), cloneDay));
                const dayMemories = memories.filter(m => isSameDay(new Date(m.dateTime), cloneDay));

                days.push(
                    <div
                        key={day.toString()}
                        className={`min-h-[100px] md:min-h-[140px] p-2 md:p-4 border border-slate-100 dark:border-slate-700 relative transition-all ${!isSameMonth(day, monthStart) ? "bg-slate-50/50 dark:bg-slate-900/50 opacity-30" : "bg-white dark:bg-slate-800"
                            } ${isSameDay(day, selectedDate) ? "ring-2 ring-primary-500 ring-inset z-10" : ""} hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer group`}
                        onClick={() => setSelectedDate(cloneDay)}
                    >
                        <div className="flex justify-between items-start">
                            <span className={`text-sm font-bold ${isToday(day) ? "w-7 h-7 bg-primary-600 text-white rounded-full flex items-center justify-center -mt-1 -ml-1" : "text-slate-500"}`}>
                                {formattedDate}
                            </span>
                            {hasMemory && (
                                <div className="flex -space-x-1 overflow-hidden">
                                    {dayMemories.slice(0, 3).map((m, idx) => (
                                        <div key={m._id} className={`w-2 h-2 rounded-full ${m.priority === 'High' ? 'bg-red-500' :
                                                m.priority === 'Medium' ? 'bg-amber-500' :
                                                    'bg-blue-500'
                                            }`} title={m.title} />
                                    ))}
                                    {dayMemories.length > 3 && (
                                        <div className="w-2 h-2 rounded-full bg-slate-400 flex items-center justify-center text-[6px] text-white font-bold">+</div>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="mt-2 space-y-1">
                            {dayMemories.slice(0, 2).map(m => (
                                <div key={m._id} className="text-[10px] md:text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 truncate font-medium">
                                    {m.title}
                                </div>
                            ))}
                        </div>
                    </div>
                );
                day = addDays(day, 1);
            }
            rows.push(
                <div className="grid grid-cols-7" key={day.toString()}>
                    {days}
                </div>
            );
            days = [];
        }

        return (
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-soft border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                        {format(currentMonth, "MMMM yyyy")}
                    </h2>
                    <div className="flex gap-2">
                        <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-all shadow-sm border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button onClick={() => setCurrentMonth(new Date())} className="px-4 py-2 font-bold text-sm text-primary-600 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-all shadow-sm border border-slate-200 dark:border-slate-700">
                            Today
                        </button>
                        <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-all shadow-sm border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                <div className="grid grid-cols-7 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <div key={d} className="py-3 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">{d}</div>
                    ))}
                </div>
                <div>{rows}</div>
            </div>
        );
    };

    const renderTimeline = () => {
        const pastMemories = memories.filter(m => isPast(new Date(m.dateTime)) && !isToday(new Date(m.dateTime))).sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
        const todayMemories = memories.filter(m => isToday(new Date(m.dateTime))).sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
        const upcomingMemories = memories.filter(m => isFuture(new Date(m.dateTime)) && !isToday(new Date(m.dateTime))).sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));

        const TimelineSection = ({ title, items, icon: Icon, color }) => (
            <div className="space-y-6">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${color}`}>
                        <Icon className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold dark:text-white uppercase tracking-wider text-sm">{title}</h2>
                </div>
                <div className="relative pl-8 space-y-8 before:content-[''] before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200 dark:before:bg-slate-700">
                    {items.length > 0 ? items.map((m) => (
                        <div key={m._id} className="relative group">
                            <div className="absolute -left-[27px] top-4 w-3.5 h-3.5 rounded-full border-2 border-primary-600 bg-white dark:bg-slate-900 z-10 group-hover:scale-125 transition-transform" />
                            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-soft border border-slate-100 dark:border-slate-700 card-hover flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-[10px] font-bold text-primary-600 bg-primary-50 dark:bg-primary-900/20 px-2 py-0.5 rounded uppercase">{m.category}</span>
                                        <span className="text-xs text-slate-400 font-medium">{format(new Date(m.dateTime), 'MMM dd, h:mm a')}</span>
                                    </div>
                                    <h3 className="font-bold text-slate-800 dark:text-white truncate">{m.title}</h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">{m.description || 'No description provided.'}</p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <Link to={`/edit/${m._id}`} className="px-4 py-2 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 rounded-xl font-bold text-sm hover:bg-slate-100 transition-all border border-slate-200 dark:border-slate-700">Edit</Link>
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${m.priority === 'High' ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-400'}`}>
                                        {m.emotion.split(' ')[1]}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="p-4 bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 text-slate-400 text-sm">
                            No memories found for this period.
                        </div>
                    )}
                </div>
            </div>
        );

        return (
            <div className="space-y-12 pb-10">
                <TimelineSection title="Today" items={todayMemories} icon={Clock} color="bg-emerald-50 text-emerald-600" />
                <TimelineSection title="Upcoming" items={upcomingMemories} icon={Plus} color="bg-primary-50 text-primary-600" />
                <TimelineSection title="Past Memories" items={pastMemories} icon={History} color="bg-slate-100 text-slate-600" />
            </div>
        );
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto animate-in fade-in duration-500">
            {renderHeader()}

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 items-start">
                <div className="xl:col-span-3">
                    {view === 'calendar' ? renderCalendar() : renderTimeline()}
                </div>

                {/* Selected Date sidebar */}
                {view === 'calendar' && (
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-soft border border-slate-100 dark:border-slate-700">
                            <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2 pt-1 border-b border-slate-50 dark:border-slate-700 pb-3">
                                <Clock className="w-5 h-5 text-primary-600" />
                                {format(selectedDate, 'MMM do, yyyy')}
                            </h3>
                            <div className="space-y-4">
                                {memories.filter(m => isSameDay(new Date(m.dateTime), selectedDate)).length > 0 ? (
                                    memories.filter(m => isSameDay(new Date(m.dateTime), selectedDate)).map(m => (
                                        <div key={m._id} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-700 hover:border-primary-200 transition-all">
                                            <p className="text-xs font-bold text-primary-600 mb-1">{format(new Date(m.dateTime), 'h:mm a')}</p>
                                            <p className="font-bold text-slate-800 dark:text-white truncate">{m.title}</p>
                                            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{m.description}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-slate-400 italic text-center py-4">No events for this day.</p>
                                )}
                                <Link
                                    to="/add"
                                    className="block w-full text-center py-3 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-2xl font-bold text-sm hover:bg-primary-100 transition-all mt-4"
                                >
                                    + Add Event
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CalendarView;
