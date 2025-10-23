import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, GuessThePromptScenario } from '../types';
import { generateGuessThePromptScenario } from '../services/geminiService';
import { Button } from './Button';
import { SparklesIcon, CheckCircleIcon, XCircleIcon, PhotographIcon } from './IconComponents';

interface GuessThePromptGameProps {
    onUpdatePoints: (points: number) => void;
}

const ImageSkeleton: React.FC = () => (
    <div className="w-full max-w-md mx-auto aspect-square bg-slate-200 rounded-lg animate-pulse flex flex-col items-center justify-center">
        <SparklesIcon className="w-16 h-16 text-brand-primary/50" />
        <p className="mt-4 text-lg font-semibold text-deep-teal/60">AI is generating an image...</p>
    </div>
);

export const GuessThePromptGame: React.FC<GuessThePromptGameProps> = ({ onUpdatePoints }) => {
    const [gameState, setGameState] = useState<'idle' | 'loading' | 'playing' | 'result'>('idle');
    const [scenario, setScenario] = useState<GuessThePromptScenario | null>(null);
    const [userGuess, setUserGuess] = useState<string | null>(null);
    const [score, setScore] = useState(0);
    const [error, setError] = useState<string | null>(null);

    const handleStartRound = useCallback(async () => {
        setGameState('loading');
        setUserGuess(null);
        setError(null);
        setScenario(null);

        try {
            const newScenario = await generateGuessThePromptScenario();
            setScenario(newScenario);
            setGameState('playing');
        } catch (err) {
            console.error("Failed to generate prompt scenario:", err);
            setError("The AI is a bit stumped. Please try starting a new game.");
            setGameState('idle');
        }
    }, []);
    
    useEffect(() => {
        // Automatically start the first round when the component mounts
        if (gameState === 'idle') {
            handleStartRound();
        }
    }, [gameState, handleStartRound]);

    const handleGuess = (guess: string) => {
        if (!scenario) return;
        setUserGuess(guess);
        setGameState('result');
        if (guess === scenario.correctPrompt) {
            const points = 30;
            setScore(prev => prev + points);
            onUpdatePoints(points);
        }
    };
    
    if (gameState === 'idle' || (gameState === 'loading' && !scenario)) {
        return (
             <div className="flex flex-col items-center justify-center text-center h-full p-4">
                 <h3 className="text-2xl font-bold font-serif text-gray-800">Guess the Prompt!</h3>
                <p className="mt-2 mb-6 max-w-sm text-slate-600">Can you figure out which text prompt was used by the AI to create the image?</p>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                <Button onClick={handleStartRound} leftIcon={<SparklesIcon />}>Start Game</Button>
            </div>
        );
    }
    
    const isCorrect = userGuess === scenario?.correctPrompt;

    return (
        <div className="flex flex-col items-center h-full p-4">
            <p className="font-bold text-lg text-brand-primary mb-4">Your Score: {score}</p>

            <div className="w-full max-w-lg mx-auto text-center">
                {gameState === 'loading' ? (
                    <ImageSkeleton/>
                ) : scenario && (
                    <img
                        src={`data:image/jpeg;base64,${scenario.imageBase64}`}
                        alt="AI generated art for the game"
                        className="w-full max-w-md mx-auto aspect-square object-cover rounded-2xl shadow-lg mb-6"
                    />
                )}
                
                <h3 className="text-xl font-bold font-serif text-gray-800 mb-4">Which prompt created this image?</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {scenario?.promptOptions.map(option => {
                        const isRevealed = gameState === 'result';
                        const isSelected = userGuess === option;
                        const isCorrectOption = option === scenario.correctPrompt;
                        
                        let buttonClass = 'bg-white hover:bg-gray-50';
                        if (isRevealed) {
                           if (isCorrectOption) {
                                buttonClass = 'bg-green-200 border-green-400';
                            } else if (isSelected) {
                                buttonClass = 'bg-red-200 border-red-400';
                            } else {
                                buttonClass = 'bg-slate-200 opacity-60';
                            }
                        }

                        return (
                            <Button
                                key={option}
                                onClick={() => handleGuess(option)}
                                disabled={isRevealed}
                                className={`!rounded-lg !text-gray-800 !font-normal !py-3 h-full transition-all duration-300 border-2 !justify-start !text-left w-full !text-sm ${buttonClass}`}
                            >
                                {option}
                            </Button>
                        );
                    })}
                </div>
                
                {gameState === 'result' && (
                    <div className="mt-6 animate-in fade-in">
                        <p className={`text-2xl font-bold font-serif flex items-center justify-center gap-2 ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                           {isCorrect ? <CheckCircleIcon/> : <XCircleIcon/>}
                           {isCorrect ? 'Correct! You earned 30 points.' : 'Not quite!'}
                        </p>
                        <Button onClick={handleStartRound} className="mt-4">Next Round</Button>
                    </div>
                )}
            </div>
        </div>
    );
};