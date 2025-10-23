import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { UserProfile, FakeProfile } from '../types';
import { generateFakeProfile, generateImageFromDesignBrief } from '../services/geminiService';
import { Button } from './Button';
import { SparklesIcon, CheckCircleIcon, XCircleIcon } from './IconComponents';

interface AIOrHumanGameProps {
    currentUser: UserProfile;
    allProfiles: UserProfile[];
    onUpdatePoints: (points: number) => void;
}

export const AIOrHumanGame: React.FC<AIOrHumanGameProps> = ({ currentUser, allProfiles, onUpdatePoints }) => {
    const [gameState, setGameState] = useState<'idle' | 'loading' | 'playing' | 'result'>('idle');
    const [roundData, setRoundData] = useState<{
        profiles: (UserProfile | (FakeProfile & { id: number, profilePicture: string }))[];
        aiProfileIndex: number;
    } | null>(null);
    const [userGuess, setUserGuess] = useState<number | null>(null);
    const [score, setScore] = useState(0);
    const [error, setError] = useState<string | null>(null);

    const otherUsers = useMemo(() => allProfiles.filter(p => p.id !== currentUser.id && p.bio && p.interestTags && p.interestTags.length > 2), [allProfiles, currentUser.id]);

    const handleStartRound = useCallback(async () => {
        if (otherUsers.length < 1) {
            setError("Not enough other user profiles in the system to start a game.");
            setGameState('idle');
            return;
        }

        setGameState('loading');
        setUserGuess(null);
        setError(null);

        try {
            const realProfile = otherUsers[Math.floor(Math.random() * otherUsers.length)];
            const fakeProfileData = await generateFakeProfile(realProfile);
            const avatarBase64 = await generateImageFromDesignBrief(fakeProfileData.avatarPrompt);
            
            const fakeProfile: FakeProfile & { id: number, profilePicture: string } = {
                ...fakeProfileData,
                id: Math.random() * -1, // Negative ID for fake profiles
                profilePicture: `data:image/jpeg;base64,${avatarBase64}`
            };
            
            const profiles: (UserProfile | (FakeProfile & { id: number, profilePicture: string }))[] = [];
            let aiProfileIndex = 0;
            if (Math.random() > 0.5) {
                profiles.push(fakeProfile, realProfile);
                aiProfileIndex = 0;
            } else {
                profiles.push(realProfile, fakeProfile);
                aiProfileIndex = 1;
            }
            
            setRoundData({ profiles, aiProfileIndex });
            setGameState('playing');
        } catch (err) {
            console.error("Failed to start AI or Human round:", err);
            setError("The AI is a bit shy right now and couldn't create a profile. Please try again.");
            setGameState('idle');
        }
    }, [currentUser, otherUsers]);

    const handleGuess = (index: number) => {
        if (!roundData) return;
        setUserGuess(index);
        setGameState('result');
        if (index === roundData.aiProfileIndex) {
            const points = 50;
            setScore(prev => prev + points);
            onUpdatePoints(points);
        }
    };
    
    const GameProfileCard: React.FC<{
        profile: any;
        onGuess: () => void;
        isRevealed: boolean;
        isAI: boolean;
        wasGuessed: boolean;
    }> = ({ profile, onGuess, isRevealed, isAI, wasGuessed }) => {
        const isCorrectGuess = isAI && wasGuessed;
        const isIncorrectGuess = !isAI && wasGuessed;
    
        let borderColor = 'border-slate-300';
        if (isRevealed) {
            borderColor = isAI ? 'border-green-500' : 'border-red-500';
        }
    
        return (
            <button
                onClick={onGuess}
                disabled={isRevealed}
                className={`w-full h-full text-left bg-white rounded-2xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300 ease-in-out group border-4 ${borderColor}`}
            >
                <div className="relative">
                    <img className="w-full h-48 object-cover" src={profile.profilePicture} alt={profile.name} />
                    {isRevealed && (
                        <div className={`absolute top-2 right-2 px-3 py-1 text-sm font-bold text-white rounded-full ${isAI ? 'bg-green-500' : 'bg-red-500'}`}>
                            {isAI ? 'AI' : 'Human'}
                        </div>
                    )}
                    {wasGuessed && (
                         <div className={`absolute top-2 left-2 p-1.5 rounded-full text-white ${isCorrectGuess ? 'bg-green-500' : 'bg-red-500'}`}>
                            {isCorrectGuess ? <CheckCircleIcon className="w-6 h-6"/> : <XCircleIcon className="w-6 h-6"/>}
                        </div>
                    )}
                </div>
                <div className="p-4">
                    <h3 className="text-xl font-bold font-serif">{profile.name}, {profile.age}</h3>
                    <p className="text-gray-500 text-sm mb-2 h-10 overflow-hidden">{profile.bio}</p>
                    <div className="flex flex-wrap gap-1">
                        {(profile.interestTags || []).slice(0, 3).map((tag: string) => (
                            <span key={tag} className="bg-brand-primary/10 text-brand-primary text-xs font-semibold px-2 py-1 rounded-full">
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
            </button>
        );
    };

    if (gameState === 'idle') {
         return (
            <div className="flex flex-col items-center justify-center text-center h-full">
                <h3 className="text-2xl font-bold font-serif text-gray-800">AI or Human?</h3>
                <p className="mt-2 mb-6 max-w-sm text-slate-600">Can you spot the fake profile generated by AI? Test your intuition!</p>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                <Button onClick={handleStartRound} leftIcon={<SparklesIcon />}>Start Game</Button>
            </div>
        );
    }
    
    if (gameState === 'loading' || !roundData) {
        return (
            <div className="flex flex-col items-center justify-center text-center h-full">
                <SparklesIcon className="w-16 h-16 text-brand-primary animate-pulse" />
                <p className="mt-4 text-xl font-semibold text-gray-800">The AI is creating a profile...</p>
                <p className="text-slate-600">This might take a moment.</p>
            </div>
        );
    }

    const isCorrect = userGuess === roundData.aiProfileIndex;

    return (
         <div className="flex flex-col items-center h-full p-4">
            <p className="font-bold text-lg text-brand-primary mb-4">Your Score: {score}</p>
            <h3 className="text-xl font-bold font-serif text-gray-800 text-center mb-4">Which profile is generated by AI?</h3>
            <div className="w-full flex-grow grid grid-cols-1 md:grid-cols-2 gap-6">
                <GameProfileCard 
                    profile={roundData.profiles[0]}
                    onGuess={() => handleGuess(0)}
                    isRevealed={gameState === 'result'}
                    isAI={roundData.aiProfileIndex === 0}
                    wasGuessed={userGuess === 0}
                />
                <GameProfileCard 
                    profile={roundData.profiles[1]}
                    onGuess={() => handleGuess(1)}
                    isRevealed={gameState === 'result'}
                    isAI={roundData.aiProfileIndex === 1}
                    wasGuessed={userGuess === 1}
                />
            </div>
            {gameState === 'result' && (
                <div className="mt-6 text-center animate-in fade-in">
                    <p className={`text-2xl font-bold font-serif ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                        {isCorrect ? 'Correct! You earned 50 points.' : 'Oops, that was a real person!'}
                    </p>
                    <Button onClick={handleStartRound} className="mt-4">Next Round</Button>
                </div>
            )}
        </div>
    );
};