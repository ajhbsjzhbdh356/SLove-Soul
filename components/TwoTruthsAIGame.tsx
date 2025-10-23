import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { UserProfile, AITwoTruthsLie } from '../types';
import { generateTwoTruthsAndALie } from '../services/geminiService';
import { Button } from './Button';
import { SparklesIcon, CheckCircleIcon, XCircleIcon, BrainCircuitIcon } from './IconComponents';

interface TwoTruthsAIGameProps {
    currentUser: UserProfile;
    onUpdatePoints: (points: number) => void;
}

export const TwoTruthsAIGame: React.FC<TwoTruthsAIGameProps> = ({ currentUser, onUpdatePoints }) => {
    const [gameState, setGameState] = useState<'idle' | 'loading' | 'playing' | 'result'>('idle');
    const [gameData, setGameData] = useState<AITwoTruthsLie | null>(null);
    const [userGuess, setUserGuess] = useState<number | null>(null);
    const [shuffledStatements, setShuffledStatements] = useState<{ text: string, originalIndex: number }[]>([]);
    const [score, setScore] = useState(0);
    const [error, setError] = useState<string | null>(null);

    const handleStartRound = useCallback(async () => {
        setGameState('loading');
        setUserGuess(null);
        setError(null);

        try {
            const data = await generateTwoTruthsAndALie(currentUser);
            setGameData(data);
            // Shuffle statements for display
            setShuffledStatements(
                data.statements
                    .map((text, originalIndex) => ({ text, originalIndex }))
                    .sort(() => Math.random() - 0.5)
            );
            setGameState('playing');
        } catch (err) {
            console.error("Failed to start AI Two Truths & a Lie round:", err);
            setError("The AI is a bit shy right now. Please try again.");
            setGameState('idle');
        }
    }, [currentUser]);

    const handleGuess = (guessedIndex: number) => {
        if (!gameData) return;
        setUserGuess(guessedIndex);
        setGameState('result');
        if (guessedIndex === gameData.lieIndex) {
            const points = 25;
            setScore(prev => prev + points);
            onUpdatePoints(points);
        }
    };

    const StatementCard: React.FC<{
        statement: { text: string, originalIndex: number };
        onGuess: () => void;
    }> = ({ statement, onGuess }) => {
        const isRevealed = gameState === 'result';
        let cardClasses = 'bg-white hover:bg-gray-50 border-slate-300';
        
        if (isRevealed) {
            const isLie = statement.originalIndex === gameData?.lieIndex;
            const wasGuessed = statement.originalIndex === userGuess;
            
            if (isLie) {
                cardClasses = 'bg-red-200 border-red-400';
            } else if (wasGuessed) { // Incorrect guess
                cardClasses = 'bg-slate-200 border-slate-400 opacity-70';
            } else { // It's a truth
                 cardClasses = 'bg-green-200 border-green-400 opacity-70';
            }
        }
        
        return (
            <Button
                onClick={onGuess}
                disabled={isRevealed}
                className={`!rounded-lg !text-gray-800 !font-normal !py-4 h-full transition-all duration-300 border-2 !justify-start !text-left w-full ${cardClasses}`}
            >
                {statement.text}
            </Button>
        );
    };

    if (gameState === 'idle') {
        return (
            <div className="flex flex-col items-center justify-center text-center h-full p-4">
                <h3 className="text-2xl font-bold font-serif text-gray-800">Two Truths & an AI Lie</h3>
                <p className="mt-2 mb-6 max-w-sm text-slate-600">An AI has created a persona. Can you spot the lie in its story?</p>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                <Button onClick={handleStartRound} leftIcon={<SparklesIcon />}>Start Game</Button>
            </div>
        );
    }
    
    if (gameState === 'loading' || !gameData) {
        return (
            <div className="flex flex-col items-center justify-center text-center h-full">
                <SparklesIcon className="w-16 h-16 text-brand-primary animate-pulse" />
                <p className="mt-4 text-xl font-semibold text-gray-800">The AI is crafting a story...</p>
            </div>
        );
    }

    const isCorrect = userGuess === gameData.lieIndex;
    
    return (
        <div className="flex flex-col items-center h-full p-4">
            <p className="font-bold text-lg text-brand-primary mb-4">Your Score: {score}</p>

            <div className="w-full max-w-lg mx-auto text-center">
                <div className="p-4 bg-white rounded-xl border border-dashed border-brand-primary/30 mb-6">
                    <p className="font-semibold text-gray-800 mb-1 flex items-center justify-center gap-2">
                        <BrainCircuitIcon className="w-5 h-5 text-brand-primary"/>
                        AI Persona
                    </p>
                    <p className="italic text-slate-700">"{gameData.persona}"</p>
                </div>
                
                <h3 className="text-xl font-bold font-serif text-gray-800 mb-4">Which one is the lie?</h3>
                
                <div className="space-y-3">
                    {shuffledStatements.map((statement, idx) => (
                        <StatementCard 
                            key={idx}
                            statement={statement}
                            onGuess={() => handleGuess(statement.originalIndex)}
                        />
                    ))}
                </div>
                
                {gameState === 'result' && (
                    <div className="mt-6 animate-in fade-in">
                        <p className={`text-2xl font-bold font-serif flex items-center justify-center gap-2 ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                           {isCorrect ? <CheckCircleIcon/> : <XCircleIcon/>}
                           {isCorrect ? 'Correct! You earned 25 points.' : 'Not quite!'}
                        </p>
                         {!isCorrect && <p className="mt-2 text-slate-600">The lie was: "{gameData.statements[gameData.lieIndex]}"</p>}
                        <Button onClick={handleStartRound} className="mt-4">Next Round</Button>
                    </div>
                )}
            </div>
        </div>
    );
};