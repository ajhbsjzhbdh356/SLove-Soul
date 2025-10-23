import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Button } from './Button';
import { UserIcon, EnvelopeIcon, LockClosedIcon } from './IconComponents';

interface SignUpPageProps {
    onSwitchToLogin: () => void;
}

export const SignUpPage: React.FC<SignUpPageProps> = ({ onSwitchToLogin }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { signup } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            await signup(name, email, password);
            // The AuthProvider will handle the redirect
        } catch (err: any) {
             if (err.code === 'auth/email-already-in-use') {
                 setError('This email is already in use. Please log in.');
            } else if (err.code === 'auth/weak-password') {
                setError('Password should be at least 6 characters.');
            } else {
                 setError(err.message || 'Failed to sign up. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <h2 className="text-4xl font-bold font-serif text-white text-center">Create Account</h2>
            {error && (
                <div className="bg-auth-rust/20 border border-auth-rust/50 text-auth-orange font-semibold px-4 py-3 rounded-lg" role="alert">
                    <p>{error}</p>
                </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                        <UserIcon className="w-5 h-5" />
                    </span>
                    <input
                        id="name-signup"
                        type="text"
                        className="peer w-full py-3 pl-10 pr-4 bg-white/10 border-2 border-white/30 rounded-lg text-white placeholder-transparent focus:outline-none focus:border-auth-orange"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    <label
                        htmlFor="name-signup"
                        className="absolute left-10 -top-2.5 text-gray-300 text-sm transition-all pointer-events-none peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-focus:-top-2.5 peer-focus:text-auth-orange peer-focus:text-sm peer-focus:font-semibold"
                    >
                        Full Name
                    </label>
                </div>
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                        <EnvelopeIcon className="w-5 h-5" />
                    </span>
                    <input
                        id="email-signup"
                        type="email"
                        className="peer w-full py-3 pl-10 pr-4 bg-white/10 border-2 border-white/30 rounded-lg text-white placeholder-transparent focus:outline-none focus:border-auth-orange"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <label
                        htmlFor="email-signup"
                        className="absolute left-10 -top-2.5 text-gray-300 text-sm transition-all pointer-events-none peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-focus:-top-2.5 peer-focus:text-auth-orange peer-focus:text-sm peer-focus:font-semibold"
                    >
                        Email Address
                    </label>
                </div>
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                        <LockClosedIcon className="w-5 h-5" />
                    </span>
                    <input
                        id="password-signup"
                        type="password"
                        className="peer w-full py-3 pl-10 pr-4 bg-white/10 border-2 border-white/30 rounded-lg text-white placeholder-transparent focus:outline-none focus:border-auth-orange"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <label
                        htmlFor="password-signup"
                        className="absolute left-10 -top-2.5 text-gray-300 text-sm transition-all pointer-events-none peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-focus:-top-2.5 peer-focus:text-auth-orange peer-focus:text-sm peer-focus:font-semibold"
                    >
                        Password
                    </label>
                </div>
                <Button type="submit" disabled={isLoading} className="w-full !py-3 !text-base text-white text-shadow-sm bg-gradient-to-br from-auth-orange to-auth-rust hover:from-auth-rust hover:to-auth-orange !shadow-lg !shadow-auth-orange/40 focus:!ring-auth-orange">
                    {isLoading ? 'Creating Account...' : 'Sign Up'}
                </Button>
            </form>
            <p className="text-center text-sm text-gray-300">
                Already have an account?{' '}
                <button onClick={onSwitchToLogin} className="font-semibold text-auth-orange hover:text-auth-rust transition-colors">
                    Log In
                </button>
            </p>
        </div>
    );
};