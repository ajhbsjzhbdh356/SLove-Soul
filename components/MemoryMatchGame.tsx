import React, { useState, useEffect, useCallback } from 'react';
import { Button } from './Button';
import { SparklesIcon } from './IconComponents';
import { UserProfile } from '../types';
import { generateProfileVibe } from '../services/geminiService';

interface MemoryMatchGameProps {
  onGameEnd: (score: number) => void;
  allProfiles: UserProfile[];
}

// New card type
interface Card {
    id: number;
    pairId: number;
    type: 'image' | 'text';
    content: string; // URL for image, vibe text for text
    isFlipped: boolean;
    isMatched: boolean;
}

const CardComponent: React.FC<{ card: Card; onClick: () => void }> = ({ card, onClick }) => {
    return (
        <div className="w-full h-full perspective-1000" onClick={onClick}>
            <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${card.isFlipped || card.isMatched ? 'rotate-y-180' : ''}`}>
                {/* Card Back */}
                <div className="absolute w-full h-full backface-hidden flex items-center justify-center bg-brand-primary rounded-lg shadow-md cursor-pointer">
                    <SparklesIcon className="w-1/2 h-1/2 text-white/50"/>
                </div>
                {/* Card Front */}
                <div className={`absolute w-full h-full backface-hidden flex items-center justify-center p-2 rounded-lg shadow-lg rotate-y-180 ${card.isMatched ? 'bg-brand-secondary/20' : 'bg-white'}`}>
                    {card.type === 'image' ? (
                        <img src={card.content} alt="Profile" className="w-full h-full object-cover rounded-md" />
                    ) : (
                        <p className="text-center text-xs sm:text-sm font-semibold text-deep-teal">{card.content}</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export const MemoryMatchGame: React.FC<MemoryMatchGameProps> = ({ onGameEnd, allProfiles }) => {
    const [cards, setCards] = useState<Card[]>([]);
    const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);
    const [gameState, setGameState] = useState<'ready' | 'loading' | 'playing' | 'gameOver'>('ready');
    const [timer, setTimer] = useState(0);

    useEffect(() => {
        let interval: number | null = null;
        if (gameState === 'playing') {
            interval = window.setInterval(() => {
                setTimer(prev => prev + 1);
            }, 1000);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [gameState]);

    const startGame = useCallback(async () => {
        setGameState('loading');
        setCards([]);
        setFlippedIndices([]);
        setMoves(0);
        setTimer(0);
        
        try {
            const shuffledProfiles = [...allProfiles].sort(() => 0.5 - Math.random());
            const selectedProfiles = shuffledProfiles.slice(0, 8);

            const vibePromises = selectedProfiles.map(p => generateProfileVibe(p));
            const vibes = await Promise.all(vibePromises);

            const newCards: Card[] = [];
            selectedProfiles.forEach((profile, index) => {
                newCards.push({
                    id: index * 2,
                    pairId: profile.id,
                    type: 'image',
                    content: profile.profilePicture,
                    isFlipped: false,
                    isMatched: false,
                });
                newCards.push({
                    id: index * 2 + 1,
                    pairId: profile.id,
                    type: 'text',
                    content: vibes[index],
                    isFlipped: false,
                    isMatched: false,
                });
            });

            setCards(newCards.sort(() => Math.random() - 0.5));
            setGameState('playing');
        } catch (error) {
            console.error("Failed to generate vibes for game:", error);
            alert("The AI had trouble starting the game. Please try again.");
            setGameState('ready');
        }
    }, [allProfiles]);

    const handleCardClick = (index: number) => {
        if (flippedIndices.length === 2 || cards[index].isFlipped || cards[index].isMatched) {
            return;
        }

        const newCards = [...cards];
        newCards[index].isFlipped = true;
        setCards(newCards);
        setFlippedIndices([...flippedIndices, index]);
    };

    const checkMatch = useCallback(() => {
        if (flippedIndices.length !== 2) return;

        setMoves(prev => prev + 1);
        const [firstIndex, secondIndex] = flippedIndices;
        const firstCard = cards[firstIndex];
        const secondCard = cards[secondIndex];

        if (firstCard.pairId === secondCard.pairId) {
            // Match
            const newCards = cards.map(card =>
                card.pairId === firstCard.pairId ? { ...card, isMatched: true, isFlipped: true } : card
            );
            setCards(newCards);
            setFlippedIndices([]);
        } else {
            // No match
            setTimeout(() => {
                const newCards = [...cards];
                newCards[firstIndex].isFlipped = false;
                newCards[secondIndex].isFlipped = false;
                setCards(newCards);
                setFlippedIndices([]);
            }, 1000);
        }
    }, [flippedIndices, cards]);

    useEffect(() => {
        checkMatch();
    }, [checkMatch]);

    useEffect(() => {
        if (cards.length > 0 && cards.every(card => card.isMatched)) {
            setGameState('gameOver');
            const timeBonus = Math.max(0, 120 - timer); // more time for this game
            const moveBonus = Math.max(0, 30 - moves) * 5;
            onGameEnd(100 + timeBonus + moveBonus);
        }
    }, [cards, timer, moves, onGameEnd]);
    
    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const renderGameContent = () => {
        switch(gameState) {
            case 'ready':
            case 'gameOver':
                return (
                    <div className="absolute inset-0 bg-white/95 rounded-lg flex flex-col items-center justify-center text-gray-800 text-center p-4 z-10">
                        {gameState === 'ready' && (
                             <>
                                <h3 className="text-3xl font-bold font-serif mb-4">Vibe Match</h3>
                                <p className="mb-6 max-w-xs">Match the profile picture to the AI-generated personality vibe!</p>
                                <Button onClick={startGame}>Start Game</Button>
                            </>
                        )}
                         {gameState === 'gameOver' && (
                            <>
                                <h3 className="text-3xl font-bold font-serif mb-4">You Win!</h3>
                                <p className="text-xl mb-6">Moves: {moves}, Time: {formatTime(timer)}</p>
                                <Button onClick={startGame}>Play Again</Button>
                            </>
                        )}
                    </div>
                );
            case 'loading':
                 return (
                    <div className="absolute inset-0 bg-white/95 rounded-lg flex flex-col items-center justify-center text-gray-800 text-center p-4 z-10">
                        <SparklesIcon className="w-16 h-16 text-brand-primary animate-pulse" />
                        <p className="mt-4 text-xl font-semibold">AI is reading the vibes...</p>
                    </div>
                );
            case 'playing':
                return (
                    <div className="grid grid-cols-4 grid-rows-4 gap-2 md:gap-4 w-full h-full">
                        {cards.map((card, index) => (
                            <CardComponent key={card.id} card={card} onClick={() => handleCardClick(index)} />
                        ))}
                    </div>
                );
        }
    };

    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-transparent rounded-xl p-2 md:p-4">
            <style>
                {`
                .perspective-1000 { perspective: 1000px; }
                .transform-style-3d { transform-style: preserve-3d; }
                .rotate-y-180 { transform: rotateY(180deg); }
                .backface-hidden { backface-visibility: hidden; }
                `}
            </style>
             <div className="flex justify-between items-center w-full max-w-lg mb-2 text-gray-700 font-bold px-2">
                <span>Moves: {moves}</span>
                <span>Time: {formatTime(timer)}</span>
            </div>
            <div className="relative w-full max-w-lg aspect-square">
                {renderGameContent()}
            </div>
        </div>
    );
};