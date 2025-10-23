import React, { useState } from 'react';
import { LoginPage } from './LoginPage';
import { SignUpPage } from './SignUpPage';
import { HeartIcon } from './IconComponents';

export const UnauthenticatedApp: React.FC = () => {
    const [isLoginView, setIsLoginView] = useState(true);

    return (
        <div className="relative min-h-screen bg-gradient-to-br from-auth-purple to-auth-teal p-4 flex flex-col items-center justify-center overflow-hidden">
            <div className="absolute top-0 -left-4 w-72 h-72 bg-auth-maroon/30 rounded-full mix-blend-screen filter blur-xl opacity-50 animate-blob"></div>
            <div className="absolute top-0 -right-4 w-72 h-72 bg-auth-orange/30 rounded-full mix-blend-screen filter blur-xl opacity-50 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-8 left-20 w-72 h-72 bg-auth-rust/30 rounded-full mix-blend-screen filter blur-xl opacity-50 animate-blob animation-delay-4000"></div>
            
            <div className="relative z-10 w-full">
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center text-gray-200">
                        <HeartIcon className="w-12 h-12 text-auth-orange mr-3" />
                        <h1 className="text-6xl font-serif font-bold">
                        SoulMate <span className="text-auth-orange">AI</span>
                        </h1>
                    </div>
                    <p className="text-gray-300 mt-2">Find your perfect match with the power of AI.</p>
                </div>
                <div className="w-full max-w-md mx-auto rounded-3xl bg-gradient-to-br from-auth-orange via-auth-maroon to-auth-rust p-[2px] shadow-2xl bg-[length:300%_300%] animate-gradient-move">
                    <div className="bg-black/20 backdrop-blur-xl w-full h-full p-8 md:p-12 rounded-[22px]">
                        {isLoginView ? (
                            <LoginPage onSwitchToSignUp={() => setIsLoginView(false)} />
                        ) : (
                            <SignUpPage onSwitchToLogin={() => setIsLoginView(true)} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};