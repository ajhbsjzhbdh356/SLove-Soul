import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { UserProfile, WouldYouRatherGame as GameData, WouldYouRatherQuestion, WouldYouRatherReport } from '../types';
import { generateWouldYouRatherQuestions, analyzeWouldYouRatherAnswers } from '../services/geminiService';
import { Button } from './Button';
import { SparklesIcon, ArrowPathIcon, PaperAirplaneIcon, UsersIcon, CheckCircleIcon, LightBulbIcon } from './IconComponents';

// Game logic helpers
const TRAIT_KEYWORDS: Record<string, string[]> = {
    Adventurous: ['adventure', 'travel', 'spontaneous', 'outdoors', 'hiking', 'new', 'explore', 'trip', 'outside'],
    Cozy: ['plan', 'safe', 'relax', 'home', 'quiet', 'cozy', 'book', 'movie', 'inside'],
    Social: ['friends', 'party', 'people', 'community', 'social', 'event', 'bar', 'cafe'],
    Creative: ['art', 'music', 'create', 'design', 'write', 'paint', 'express'],
    Logical: ['think', 'plan', 'reason', 'practical', 'logical', 'efficient', 'work'],
    Foodie: ['food', 'restaurant', 'cook', 'eat', 'cafe', 'brunch', 'dinner'],
};

const getSimulatedOpponentAnswer = (opponent: UserProfile, question: WouldYouRatherQuestion): string => {
    const profileText = `${opponent.bio.toLowerCase()} ${opponent.interestTags?.join(' ').toLowerCase()}`;

    const getOptionScore = (option: string): number => {
        let score = 0;
        const lowerOption = option.toLowerCase();
        for (const keywords of Object.values(TRAIT_KEYWORDS)) {
            if (keywords.some(kw => lowerOption.includes(kw) && profileText.includes(kw))) {
                score++;
            }
        }
        return score;
    };

    const scoreA = getOptionScore(question.optionA);
    const scoreB = getOptionScore(question.optionB);

    if (scoreA === scoreB) {
        return Math.random() > 0.5 ? question.optionA : question.optionB;
    }
    return scoreA > scoreB ? question.optionA : question.optionB;
};

// Component props
interface WouldYouRatherGameProps {
    currentUser: UserProfile;
    allProfiles: UserProfile[];
    onUpdatePoints: (points: number) => void;
    onStartChat: (profile: UserProfile) => void;
}

type GameState = 'idle' | 'loading' | 'playing' | 'revealing' | 'analyzing' | 'results';

export const WouldYouRatherGameComponent: React.FC<WouldYouRatherGameProps> = ({ currentUser, allProfiles, onUpdatePoints, onStartChat }) => {
    const [gameState, setGameState] = useState<GameState>('idle');
    const [currentMatch, setCurrentMatch] = useState<UserProfile | null>(null);
    const [gameData, setGameData] = useState<GameData | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [error, setError] = useState<string | null>(null);
    
    const otherUsers = useMemo(() => allProfiles.filter(p => p.id !== currentUser.id && p.bio && p.interestTags && p.interestTags.length > 2), [allProfiles, currentUser.id]);

    const selectRandomMatch = useCallback(() => {
        if (otherUsers.length > 0) {
            const randomIndex = Math.floor(Math.random() * otherUsers.length);
            setCurrentMatch(otherUsers[randomIndex]);
        } else {
            setError("Not enough other user profiles in the system to start a game.");
        }
    }, [otherUsers]);

    useEffect(() => {
        selectRandomMatch();
    }, [selectRandomMatch]);

    const handleStartGame = async () => {
        if (!currentMatch) return;
        setGameState('loading');
        setError(null);
        try {
            const questions = await generateWouldYouRatherQuestions(currentUser, currentMatch);
            setGameData({
                id: `wyr-${Date.now()}`,
                state: 'playing',
                opponentProfile: currentMatch,
                questions,
                answers: [],
            });
            setCurrentQuestionIndex(0);
            setGameState('playing');
        } catch (err) {
            setError("Sorry, the AI couldn't create a game. Please try again.");
            setGameState('idle');
        }
    };

    const handleAnswer = (userAnswer: string) => {
        if (!gameData || !currentMatch) return;
        
        const opponentAnswer = getSimulatedOpponentAnswer(currentMatch, gameData.questions[currentQuestionIndex]);
        const newAnswers = [...gameData.answers, { user: userAnswer, opponent: opponentAnswer }];
        
        setGameData({ ...gameData, answers: newAnswers });
        setGameState('revealing');
    };

    const handleNext = async () => {
        if (!gameData) return;
        if (currentQuestionIndex < gameData.questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setGameState('playing');
        } else {
            // Game over, analyze results
            setGameState('analyzing');
            try {
                const report = await analyzeWouldYouRatherAnswers(currentUser, gameData.opponentProfile, gameData.questions, gameData.answers);
                setGameData(prev => prev ? ({ ...prev, state: 'completed', report }) : null);
                onUpdatePoints(50);
                setGameState('results');
            } catch (err) {
                setError("Sorry, the AI couldn't analyze your results.");
                setGameState('idle');
            }
        }
    };
    
    const handlePlayAgain = () => {
        setGameData(null);
        setCurrentQuestionIndex(0);
        selectRandomMatch();
        setGameState('idle');
    };

    // Render logic
    if (gameState === 'idle') {
        return (
            <div className="flex flex-col items-center justify-center text-center h-full">
                <h3 className="text-2xl font-bold font-serif text-gray-800">Would You Rather?</h3>
                <p className="mt-2 mb-6 max-w-sm text-slate-600">Discover compatibility through fun choices. Play against a potential match!</p>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                {currentMatch ? (
                    <>
                        <p className="text-slate-600 mb-2">Your opponent:</p>
                        <div className="flex items-center gap-2 p-2 rounded-full bg-white shadow-sm mb-4">
                            <img src={currentMatch.profilePicture} alt={currentMatch.name} className="w-10 h-10 rounded-full object-cover"/>
                            <span className="font-semibold text-gray-800">{currentMatch.name}</span>
                        </div>
                        <div className="flex gap-4">
                            <Button variant="secondary" onClick={selectRandomMatch} leftIcon={<ArrowPathIcon className="w-5 h-5"/>}>New Opponent</Button>
                            <Button onClick={handleStartGame} leftIcon={<SparklesIcon />}>Start Game</Button>
                        </div>
                    </>
                ) : <p className="text-slate-500">Finding an opponent...</p>}
            </div>
        );
    }

    if (gameState === 'loading' || !gameData) {
         return (
            <div className="flex flex-col items-center justify-center text-center h-full">
                <SparklesIcon className="w-16 h-16 text-brand-primary animate-pulse" />
                <p className="mt-4 text-xl font-semibold text-gray-800">AI is crafting your questions...</p>
            </div>
        );
    }
    
    const question = gameData.questions[currentQuestionIndex];
    const lastAnswer = gameState === 'revealing' ? gameData.answers[currentQuestionIndex] : null;

    if (gameState === 'playing' || gameState === 'revealing') {
        return (
            <div className="flex flex-col items-center h-full p-4 text-center">
                 <p className="font-semibold text-slate-500 mb-4">Question {currentQuestionIndex + 1} of {gameData.questions.length}</p>
                 <h3 className="text-xl font-bold font-serif text-gray-800 mb-6">{question.question}</h3>
                 
                {gameState === 'playing' ? (
                     <div className="w-full max-w-md space-y-3">
                        <Button onClick={() => handleAnswer(question.optionA)} className="w-full !justify-center !text-base !py-4" variant="secondary">{question.optionA}</Button>
                        <Button onClick={() => handleAnswer(question.optionB)} className="w-full !justify-center !text-base !py-4" variant="secondary">{question.optionB}</Button>
                    </div>
                ) : ( // revealing state
                    <div className="w-full max-w-xl animate-in fade-in">
                        <div className="grid grid-cols-2 gap-4 text-center">
                             <div>
                                <p className="font-semibold text-gray-800">You Chose:</p>
                                <p className="mt-2 p-3 bg-brand-primary/10 text-brand-primary rounded-lg font-medium">{lastAnswer?.user}</p>
                            </div>
                            <div>
                                <p className="font-semibold text-gray-800">{gameData.opponentProfile.name} Chose:</p>
                                <p className="mt-2 p-3 bg-brand-secondary/10 text-brand-secondary rounded-lg font-medium">{lastAnswer?.opponent}</p>
                            </div>
                        </div>
                        <Button onClick={handleNext} className="mt-8">
                            {currentQuestionIndex < gameData.questions.length - 1 ? 'Next Question' : 'See Results'}
                        </Button>
                    </div>
                )}
            </div>
        );
    }

    if (gameState === 'analyzing') {
         return (
            <div className="flex flex-col items-center justify-center text-center h-full">
                <SparklesIcon className="w-16 h-16 text-brand-primary animate-pulse" />
                <p className="mt-4 text-xl font-semibold text-gray-800">Analyzing your compatibility...</p>
            </div>
        );
    }

    if (gameState === 'results' && gameData.report) {
        return (
            <div className="flex flex-col h-full p-6 items-center text-center">
                 <h3 className="text-2xl font-bold font-serif text-gray-800">Your Compatibility Vibe</h3>
                 <p className="text-slate-500 mb-4">with {gameData.opponentProfile.name}</p>
                 <div className="w-full flex-grow p-6 bg-white rounded-xl shadow-inner space-y-4">
                    <h4 className="text-3xl font-bold font-serif text-brand-primary">{gameData.report.title}</h4>
                    <p className="text-slate-700">{gameData.report.analysis}</p>
                     <div className="pt-4 border-t border-brand-primary/20">
                        <p className="font-semibold text-gray-800">Conversation starter:</p>
                        <p className="italic text-slate-800 mt-1">"{gameData.report.conversationStarter}"</p>
                    </div>
                 </div>
                 <div className="mt-6 flex flex-wrap justify-center gap-4">
                     <Button variant="secondary" onClick={handlePlayAgain}>Play Again</Button>
                     <Button onClick={() => onStartChat(gameData.opponentProfile)} leftIcon={<PaperAirplaneIcon/>}>Chat with {gameData.opponentProfile.name.split(' ')[0]}</Button>
                 </div>
            </div>
        );
    }
    
    return null; // Fallback
};