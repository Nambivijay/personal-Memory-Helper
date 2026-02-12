import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    User,
    Mail,
    Lock,
    Phone,
    ArrowRight,
    BrainCircuit,
    Loader2,
    AlertCircle,
    Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { signup } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            return setError('Passwords do not match');
        }

        setLoading(true);
        try {
            await signup({
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                password: formData.password
            });
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create account. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const InputField = ({ label, name, type, icon: Icon, placeholder }) => (
        <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">{label}</label>
            <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                    <Icon className="w-5 h-5" />
                </div>
                <input
                    name={name}
                    type={type}
                    required
                    value={formData[name]}
                    onChange={handleChange}
                    className="block w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 border-2 border-transparent rounded-2xl focus:border-primary-500/20 focus:ring-4 focus:ring-primary-500/5 focus:bg-white dark:focus:bg-slate-800 transition-all font-semibold dark:text-white placeholder-slate-400"
                    placeholder={placeholder}
                />
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4 transition-colors duration-300">
            <div className="max-w-xl w-full bg-white dark:bg-slate-800 rounded-[3rem] shadow-premium p-8 md:p-12 relative overflow-hidden flex flex-col md:flex-row gap-12 border border-slate-100 dark:border-slate-700">
                {/* Visual Side */}
                <div className="hidden md:flex flex-col justify-between w-1/3 bg-slate-900 dark:bg-slate-950 p-8 rounded-[2rem] text-white relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                        <div className="absolute top-10 left-10 w-20 h-20 border-2 border-white rounded-full"></div>
                        <div className="absolute bottom-20 right-5 w-32 h-32 border-2 border-white/20 rounded-full"></div>
                    </div>

                    <div className="relative z-10">
                        <BrainCircuit className="w-10 h-10 text-primary-400 mb-6" />
                        <h2 className="text-2xl font-black leading-tight italic">Store memories, not just data.</h2>
                    </div>

                    <div className="space-y-4 relative z-10">
                        {[
                            'Voice-to-text input',
                            'AI Smart Reminders',
                            'Temporal Timeline',
                            'Privacy Focused'
                        ].map((feat, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                <Check className="w-4 h-4 text-emerald-400" /> {feat}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Form Side */}
                <div className="flex-1">
                    <div className="mb-8">
                        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Create Account</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium italic">Start your digital second brain</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400 text-sm font-semibold animate-in fade-in slide-in-from-top-2">
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField label="Full Name" name="name" type="text" icon={User} placeholder="John Doe" />
                            <InputField label="Email" name="email" type="email" icon={Mail} placeholder="john@doe.com" />
                        </div>

                        <InputField label="Phone Number" name="phone" type="tel" icon={Phone} placeholder="+1 (555) 000-0000" />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField label="Password" name="password" type="password" icon={Lock} placeholder="••••••••" />
                            <InputField label="Confirm" name="confirmPassword" type="password" icon={Lock} placeholder="••••••••" />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary-600 hover:bg-primary-700 text-white py-4 rounded-2xl font-bold shadow-xl shadow-primary-100 dark:shadow-none flex items-center justify-center gap-2 group/btn transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-70 mt-4"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    Join the Community
                                    <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center md:text-left">
                        <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">
                            Already have an account?
                            <Link to="/login" className="ml-2 text-primary-600 font-bold hover:underline italic">
                                Sign In
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;
