import React, { useState, useCallback } from 'react';
import { PeaceKeeperScenario, PeaceKeeperAnalysis } from '../types';
import { generatePeaceKeeperScenario, analyzePeaceKeeperResponse } from '../services/geminiService';
import { Button } from './Button';
import { SparklesIcon, CheckCircleIcon, LightBulbIcon, CircularProgress } from './IconComponents';

interface PeaceKeeperGameProps {
    onUpdatePoints: (points: number) => void;
}

const ResultCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-cream/60 p-4 rounded-lg border border-dusty-rose/30">
        <div className="flex items-center gap-3 mb-2">
            <div className="flex-shrink-0 text-rose-gold">{icon}</div>
            <h4 className="font-semibold text-deep-teal">{title}</h4>
        </div>
        <div className="pl-9 text-slate-700">{children}</div>
    </div>
);


export const PeaceKeeperGame: React.FC<PeaceKeeperGameProps> = ({ onUpdatePoints }) => {
    const [gameState, setGameState] = useState<'idle' | 'loading' | 'playing' | 'analyzing' | 'results'>('idle');
    const [scenario, setScenario] = useState<PeaceKeeperScenario | null>(null);
    const [userResponse, setUserResponse] = useState('');
    const [analysis, setAnalysis] = useState<PeaceKeeperAnalysis | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleStartRound = useCallback(async () => {
        setGameState('loading');
        setUserResponse('');
        setAnalysis(null);
        setError(null);

        try {
            const newScenario = await generatePeaceKeeperScenario();
            setScenario(newScenario);
            setGameState('playing');
        } catch (err) {
            console.error("Failed to start Peace Keeper round:", err);
            setError("The AI is a bit stumped. Please try starting a new game.");
            setGameState('idle');
        }
    }, []);

    const handleSubmit = async () => {
        if (!scenario || !userResponse.trim()) return;
        setGameState('analyzing');
        setError(null);
        try {
            const report = await analyzePeaceKeeperResponse(scenario.scenario, scenario.harshMessage, userResponse);
            setAnalysis(report);
            const points = Math.round(report.score / 2); // e.g., max 50 points
            onUpdatePoints(points);
            setGameState('results');
        } catch (err) {
            setError("Sorry, the AI couldn't analyze your response. Please try again.");
            setGameState('playing'); // Go back to playing state on error
        }
    };

    if (gameState === 'idle') {
        return (
            <div className="flex flex-col items-center justify-center text-center h-full">
                <h3 className="text-2xl font-bold font-serif text-gray-800">Peace Keeper</h3>
                <p className="mt-2 mb-6 max-w-sm text-slate-600">Practice turning harsh messages into constructive conversations. Rephrase the message to earn points!</p>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                <Button onClick={handleStartRound} leftIcon={<SparklesIcon />}>Start a Round</Button>
            </div>
        );
    }
    
    if (gameState === 'loading' || !scenario) {
        return (
            <div className="flex flex-col items-center justify-center text-center h-full">
                <SparklesIcon className="w-16 h-16 text-brand-primary animate-pulse" />
                <p className="mt-4 text-xl font-semibold text-gray-800">AI is creating a scenario...</p>
            </div>
        );
    }

    if (gameState === 'playing' || gameState === 'analyzing') {
        return (
            <div className="flex flex-col h-full p-4 items-center">
                <div className="w-full max-w-2xl">
                    <div className="p-4 bg-white rounded-xl border border-dashed border-brand-primary/30 mb-4">
                        <p className="font-semibold text-gray-800 mb-1">The Scenario:</p>
                        <p className="italic text-slate-700">"{scenario.scenario}"</p>
                    </div>
                    <div className="p-4 bg-red-100/50 border border-red-300/50 rounded-xl mb-4">
                        <p className="font-semibold text-red-800 mb-1">Harsh Message to Rephrase:</p>
                        <p className="italic text-red-900">"{scenario.harshMessage}"</p>
                    </div>
                    
                    <textarea
                        value={userResponse}
                        onChange={(e) => setUserResponse(e.target.value)}
                        placeholder="Rewrite the message here using 'I feel' statements..."
                        className="w-full h-32 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent transition"
                        disabled={gameState === 'analyzing'}
                    />
                    <Button onClick={handleSubmit} disabled={!userResponse.trim() || gameState === 'analyzing'} className="w-full mt-4">
                        {gameState === 'analyzing' ? 'Analyzing...' : 'Submit for Feedback'}
                    </Button>
                </div>
            </div>
        );
    }
    
    if (gameState === 'results' && analysis) {
        const points = Math.round(analysis.score / 2);
        return (
            <div className="flex flex-col h-full p-4 items-center overflow-y-auto no-scrollbar">
                <div className="w-full max-w-2xl space-y-4">
                    <h3 className="text-2xl font-bold font-serif text-gray-800 text-center">Your Results</h3>
                    <div className="flex items-center justify-center gap-4 bg-cream p-4 rounded-xl">
                        <CircularProgress progress={analysis.score} className="w-32 h-32" strokeWidth={10}>
                           <div className="flex flex-col items-center justify-center">
                                <span className="text-3xl font-bold text-deep-teal">{analysis.score}</span>
                                <span className="text-sm font-semibold text-slate-500">/ 100</span>
                            </div>
                        </CircularProgress>
                        <div className="text-left">
                            <p className="text-xl font-bold text-brand-primary">You earned {points} points!</p>
                        </div>
                    </div>
                    
                    <ResultCard icon={<CheckCircleIcon className="w-6 h-6 text-green-500" />} title="What Went Well">
                        <ul className="list-disc list-inside">
                            {analysis.feedback.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </ResultCard>
                     <ResultCard icon={<LightBulbIcon className="w-6 h-6 text-yellow-500" />} title="Suggestions for Improvement">
                        <ul className="list-disc list-inside">
                            {analysis.suggestions.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </ResultCard>
                     <ResultCard icon={<SparklesIcon className="w-6 h-6" />} title="AI's Example Response">
                        <p className="italic">"{analysis.exampleResponse}"</p>
                    </ResultCard>

                    <Button onClick={handleStartRound} className="w-full mt-4">Play Again</Button>
                </div>
            </div>
        );
    }

    return null;
};
