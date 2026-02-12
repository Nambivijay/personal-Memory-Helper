import React, { useState } from 'react';
import {
    User,
    Mail,
    Phone,
    Shield,
    Key,
    Calendar,
    Edit2,
    Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const Profile = () => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || ''
    });

    const handleUpdate = async () => {
        try {
            await api.put('/auth/me', formData);
            setIsEditing(false);
        } catch (err) {
            console.error(err);
        }
    };

    const InfoCard = ({ icon: Icon, label, value, name, type = "text" }) => (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-soft group transition-all hover:bg-slate-50 dark:hover:bg-slate-700/50">
            <div className="flex items-center gap-4 mb-2">
                <div className="p-2.5 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded-xl">
                    <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</span>
            </div>
            {isEditing && name !== 'email' ? (
                <input
                    type={type}
                    value={formData[name]}
                    onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
                    className="w-full bg-slate-100 dark:bg-slate-900 border-none rounded-xl px-4 py-2 mt-1 focus:ring-2 focus:ring-primary-500 font-semibold dark:text-white"
                />
            ) : (
                <p className="text-lg font-bold text-slate-800 dark:text-white ml-2">{value || 'Not provided'}</p>
            )}
        </div>
    );

    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto animate-in fade-in duration-500">
            {/* Profile Banner */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-soft border border-slate-100 dark:border-slate-700 mb-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-50 dark:bg-primary-900/10 rounded-full -mr-20 -mt-20 blur-3xl opacity-50"></div>

                <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                    <div className="w-32 h-32 rounded-3xl bg-primary-600 flex items-center justify-center text-white text-5xl font-bold shadow-xl shadow-primary-200">
                        {user?.name?.[0]?.toUpperCase()}
                    </div>

                    <div className="flex-1 text-center md:text-left">
                        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-2">
                            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{user?.name}</h1>
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-xs font-bold rounded-full w-fit mx-auto md:mx-0">
                                Verified Member
                            </span>
                        </div>
                        <p className="text-slate-500 flex items-center justify-center md:justify-start gap-2">
                            <Mail className="w-4 h-4" /> {user?.email}
                        </p>
                        <div className="mt-6 flex items-center justify-center md:justify-start gap-3">
                            <button
                                onClick={() => isEditing ? handleUpdate() : setIsEditing(true)}
                                className="flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-200 hover:scale-[1.02] active:scale-95 transition-all"
                            >
                                {isEditing ? <><Check className="w-4 h-4" /> Save Profile</> : <><Edit2 className="w-4 h-4" /> Edit Profile</>}
                            </button>
                            {isEditing && (
                                <button
                                    onClick={() => setIsEditing(false)}
                                    className="px-6 py-2.5 font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-all"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Profile Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InfoCard icon={User} label="Full Name" value={formData.name} name="name" />
                <InfoCard icon={Mail} label="Email Address" value={formData.email} name="email" type="email" />
                <InfoCard icon={Phone} label="Mobile Number" value={formData.phone} name="phone" type="tel" />
                <InfoCard icon={Calendar} label="Member Since" value="February 2026" name="joined" />
            </div>

            <div className="mt-8 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-3xl p-6 flex items-center gap-4">
                <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm text-amber-600">
                    <Key className="w-6 h-6" />
                </div>
                <div>
                    <h4 className="font-bold text-amber-800 dark:text-amber-400">Security Recommendation</h4>
                    <p className="text-sm text-amber-700 dark:text-amber-500/80">Consider changing your password every 90 days to keep your brain data secure.</p>
                </div>
                <button className="ml-auto text-sm font-bold text-amber-800 dark:text-amber-400 hover:underline">Change Now</button>
            </div>
        </div>
    );
};

export default Profile;
