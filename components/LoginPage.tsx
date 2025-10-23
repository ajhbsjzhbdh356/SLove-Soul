import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Button } from './Button';
import { EnvelopeIcon, LockClosedIcon } from './IconComponents';

interface LoginPageProps {
    onSwitchToSignUp: () => void;
}

const AnimatedCredentials = () => {
    // A simplified envelope icon with eyes
    const EnvelopeCharacter = (props: React.SVGProps<SVGSVGElement>) => (
        <svg viewBox="0 0 24 24" {...props}>
            <g fill="#e0e0e0">
              <path d="M20,4H4A2,2 0 0,0 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V6A2,2 0 0,0 20,4M20,8L12,13L4,8V6L12,11L20,6V8Z" />
            </g>
            <circle cx="8" cy="12" r="1.5" fill="#212121" />
            <circle cx="16" cy="12" r="1.5" fill="#212121" />
            <circle cx="8.5" cy="11.5" r="0.5" fill="white" />
            <circle cx="16.5" cy="11.5" r="0.5" fill="white" />
        </svg>
    );

    // A simplified padlock icon with eyes
    const PadlockCharacter = (props: React.SVGProps<SVGSVGElement>) => (
        <svg viewBox="0 0 24 24" {...props}>
             <g fill="#e0e0e0">
                <path d="M18,8H17V6A5,5 0 0,0 12,1A5,5 0 0,0 7,6V8H6A2,2 0 0,0 4,10V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V10A2,2 0 0,0 18,8M12,3A3,3 0 0,1 15,6V8H9V6A3,3 0 0,1 12,3M18,20H6V10H18V20Z" />
             </g>
            <circle cx="10" cy="15" r="1.5" fill="#212121" />
            <circle cx="14" cy="15" r="1.5" fill="#212121" />
            <circle cx="10.5" cy="14.5" r="0.5" fill="white" />
            <circle cx="14.5" cy="14.5" r="0.5" fill="white" />
        </svg>
    );

    return (
        <div className="flex justify-center items-center gap-8 h-20 mb-2">
            <div className="animate-creds-float">
                <EnvelopeCharacter className="w-16 h-16 drop-shadow-lg" />
            </div>
            <div className="animate-creds-float-rev [animation-delay:-2s]">
                <PadlockCharacter className="w-14 h-14 drop-shadow-lg" />
            </div>
        </div>
    );
};

export const LoginPage: React.FC<LoginPageProps> = ({ onSwitchToSignUp }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            await login(email, password);
            // The AuthProvider will handle the redirect
        } catch (err: any) {
            setError(err.message || 'Failed to log in. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <AnimatedCredentials />
            <h2 className="text-4xl font-bold font-serif text-white text-center">Welcome Back</h2>
            {error && (
                <div className="bg-auth-rust/20 border border-auth-rust/50 text-auth-orange font-semibold px-4 py-3 rounded-lg" role="alert">
                    <p>{error}</p>
                </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                        <EnvelopeIcon className="w-5 h-5" />
                    </span>
                    <input
                        id="email-login"
                        type="email"
                        className="peer w-full py-3 pl-10 pr-4 bg-white/10 border-2 border-white/30 rounded-lg text-white placeholder-transparent focus:outline-none focus:border-auth-orange"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <label
                        htmlFor="email-login"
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
                        id="password-login"
                        type="password"
                        className="peer w-full py-3 pl-10 pr-4 bg-white/10 border-2 border-white/30 rounded-lg text-white placeholder-transparent focus:outline-none focus:border-auth-orange"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <label
                        htmlFor="password-login"
                        className="absolute left-10 -top-2.5 text-gray-300 text-sm transition-all pointer-events-none peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-focus:-top-2.5 peer-focus:text-auth-orange peer-focus:text-sm peer-focus:font-semibold"
                    >
                        Password
                    </label>
                </div>
                <Button type="submit" disabled={isLoading} className="w-full !py-3 !text-base text-white text-shadow-sm bg-gradient-to-br from-auth-orange to-auth-rust hover:from-auth-rust hover:to-auth-orange !shadow-lg !shadow-auth-orange/40 focus:!ring-auth-orange">
                    {isLoading ? 'Logging In...' : 'Log In'}
                </Button>
            </form>
            <p className="text-center text-sm text-gray-300">
                Don't have an account?{' '}
                <button onClick={onSwitchToSignUp} className="font-semibold text-auth-orange hover:text-auth-rust transition-colors">
                    Sign Up
                </button>
            </p>
        </div>
    );
};