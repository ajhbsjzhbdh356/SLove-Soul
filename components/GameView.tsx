import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { UserProfile, PurchasableBadge, PurchasableBadgeId, RPSChoice, RPSResult, GuessTheVibeScenario, FakeProfile } from '../types';
import { BubbleShooterGame } from './BubbleShooterGame';
import { Button } from './Button';
import { SparklesIcon, TrophyIcon, LightBulbIcon, PencilIcon, CameraIcon, ChatBubbleBottomCenterTextIcon, ChatBubbleLeftRightIcon, UsersIcon, CheckCircleIcon, GemIcon, LaurelWreathIcon, ShootingStarIcon, ArrowLeftIcon, HandRockIcon, HandPaperIcon, HandScissorsIcon, BookHeartIcon, CpuChipIcon, PuzzlePieceIcon, PhotographIcon } from './IconComponents';
import { MemoryMatchGame } from './MemoryMatchGame';
import { RockPaperScissorsGame } from './RockPaperScissorsGame';
import { playRPS, generateGuessTheVibeScenario } from '../services/geminiService';
import { VibeWeaverGame } from './VibeWeaverGame';
import { AIOrHumanGame } from './AIOrHumanGame';
import { WouldYouRatherGameComponent } from './WouldYouRatherGame';
import { TwoTruthsAIGame } from './TwoTruthsAIGame';
import { GuessThePromptGame } from './GuessThePromptGame';
import { PeaceKeeperGame } from './PeaceKeeperGame';

interface GameViewProps {
    currentUser: UserProfile;
    allProfiles: UserProfile[];
    onUpdateUserPoints: (userId: number, points: number) => void;
    onRedeemPicks: () => Promise<void>;
    isRedeeming: boolean;
    unlockedAchievements: Set<string>;
    claimedAchievements: Set<string>;
    onClaimAchievement: (id: string, points: number) => void;
    onBuyBadge: (badgeId: PurchasableBadgeId, cost: number) => void;
    onEquipBadge: (badgeId: PurchasableBadgeId) => void;
    onStartChat: (profile: UserProfile) => void;
    initialGame: string | null;
    onGameSelected: () => void;
    loadingAction: string | null;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  points: number;
  icon: React.ComponentType<{ className?: string }>;
}

const ALL_ACHIEVEMENTS: Achievement[] = [
    {
        id: 'PROFILE_MAKER',
        title: 'Profile Maker',
        description: 'Fill out your bio and story sections.',
        points: 50,
        icon: PencilIcon,
    },
    {
        id: 'PHOTO_FANATIC',
        title: 'Photo Fanatic',
        description: 'Upload at least 3 photos to your profile.',
        points: 50,
        icon: CameraIcon,
    },
    {
        id: 'PROMPT_PRO',
        title: 'Prompt Pro',
        description: 'Answer all 3 of your profile prompts.',
        points: 75,
        icon: ChatBubbleBottomCenterTextIcon,
    },
    {
        id: 'ICEBREAKER',
        title: 'Icebreaker',
        description: 'Start your first conversation.',
        points: 25,
        icon: ChatBubbleLeftRightIcon,
    },
    {
        id: 'SOCIAL_BUTTERFLY',
        title: 'Social Butterfly',
        description: 'Start 5 conversations.',
        points: 100,
        icon: UsersIcon,
    },
];

export const ALL_PURCHASABLE_BADGES: PurchasableBadge[] = [
    { id: 'GEM', name: 'Heart of Gold', cost: 500, icon: GemIcon },
    { id: 'LAUREL', name: 'Verified Victor', cost: 1000, icon: LaurelWreathIcon },
    { id: 'SHOOTING_STAR', name: 'Shooting Star', cost: 1500, icon: ShootingStarIcon },
];

export const getBadgeById = (id: PurchasableBadgeId): PurchasableBadge | undefined => {
    return ALL_PURCHASABLE_BADGES.find(b => b.id === id);
}

const ChoiceButton: React.FC<{
    choice: RPSChoice;
    onClick: () => void;
    disabled?: boolean;
}> = ({ choice, onClick, disabled }) => {
    const icons: Record<RPSChoice, React.ReactNode> = {
        rock: <HandRockIcon className="w-12 h-12" />,
        paper: <HandPaperIcon className="w-12 h-12" />,
        scissors: <HandScissorsIcon className="w-12 h-12" />,
    };

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className="p-6 bg-white rounded-2xl shadow-lg border-2 border-transparent hover:border-brand-primary hover:scale-105 transform transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            aria-label={`Choose ${choice}`}
        >
            {icons[choice]}
        </button>
    );
};

const ChoiceDisplay: React.FC<{
    choice?: RPSChoice | null;
    label: string;
    isWinner?: boolean;
    isLoading?: boolean;
}> = ({ choice, label, isWinner, isLoading }) => {
    const icons: Record<RPSChoice, React.ReactNode> = {
        rock: <HandRockIcon className="w-24 h-24" />,
        paper: <HandPaperIcon className="w-24 h-24" />,
        scissors: <HandScissorsIcon className="w-24 h-24" />,
    };
    const borderColor = isWinner ? 'border-green-400' : 'border-slate-300';
    return (
        <div className="flex flex-col items-center gap-4">
            <h3 className="text-xl font-bold font-serif text-gray-800">{label}</h3>
            <div className={`w-48 h-48 rounded-full flex items-center justify-center bg-white shadow-inner border-4 ${borderColor}`}>
                {isLoading ? (
                    <SparklesIcon className="w-16 h-16 text-brand-primary animate-pulse" />
                ) : choice ? (
                    icons[choice]
                ) : (
                    <div className="w-24 h-24 rounded-full bg-slate-200" />
                )}
            </div>
        </div>
    );
};

const RPSBattleMode: React.FC<{ onExit: () => void; onUpdatePoints: (points: number) => void }> = ({ onExit, onUpdatePoints }) => {
    const [battleState, setBattleState] = useState({
        score: { user: 0, ai: 0 },
        round: 1,
        userChoice: null as RPSChoice | null,
        aiChoice: null as RPSChoice | null,
        result: null as RPSResult | null,
        gameOver: false,
        matchResult: null as 'win' | 'lose' | 'draw' | null,
        pointsAwarded: 0,
    });
    const [isLoading, setIsLoading] = useState(false);

    const resetBattle = () => {
        setBattleState({
            score: { user: 0, ai: 0 },
            round: 1,
            userChoice: null,
            aiChoice: null,
            result: null,
            gameOver: false,
            matchResult: null,
            pointsAwarded: 0,
        });
    };

    const handlePlay = async (choice: RPSChoice) => {
        setIsLoading(true);
        setBattleState(prev => ({ ...prev, userChoice: choice, result: null, aiChoice: null }));
        
        try {
            const { aiChoice, result } = await playRPS(choice);
            
            let newScore = { ...battleState.score };
            if (result === 'win') newScore.user++;
            if (result === 'lose') newScore.ai++;

            let gameOver = false;
            let matchResult: 'win' | 'lose' | 'draw' | null = null;
            let pointsAwarded = 0;

            const isLastRound = battleState.round === 5;
            const userWins = newScore.user;
            const aiWins = newScore.ai;
            
            if (userWins === 3 || aiWins === 3 || isLastRound) {
                gameOver = true;
                if (userWins > aiWins) {
                    matchResult = 'win';
                    pointsAwarded = 100;
                } else if (aiWins > userWins) {
                    matchResult = 'lose';
                    pointsAwarded = 10;
                } else {
                    matchResult = 'draw';
                    pointsAwarded = 50;
                }
                onUpdatePoints(pointsAwarded);
            }
            
            setBattleState(prev => ({
                ...prev,
                aiChoice,
                result,
                score: newScore,
                gameOver,
                matchResult,
                pointsAwarded
            }));

        } catch (error) {
            console.error("RPS battle error:", error);
            alert("The AI opponent is thinking too hard! Please try again.");
            setBattleState(prev => ({ ...prev, userChoice: null }));
        } finally {
            setIsLoading(false);
        }
    };

    const handleNextRound = () => {
        setBattleState(prev => ({
            ...prev,
            round: prev.round + 1,
            userChoice: null,
            aiChoice: null,
            result: null,
        }));
    };

    const resultText = useMemo(() => {
        if (!battleState.result) return '...';
        switch (battleState.result) {
            case 'win': return 'You Win this Round!';
            case 'lose': return "AI Wins this Round!";
            case 'draw': return "It's a Draw!";
        }
    }, [battleState.result]);

    return (
        <div className="w-full h-full flex flex-col bg-white rounded-xl p-4 md:p-6 relative">
            <Button variant="ghost" onClick={onExit} leftIcon={<ArrowLeftIcon />} className="absolute top-4 left-4 !px-3">Back</Button>
            <h2 className="text-3xl font-bold font-serif text-gray-800 text-center mb-2">RPS Battle</h2>
            
            {!battleState.gameOver ? (
                <p className="text-center font-semibold text-slate-500 mb-4">
                    Round {battleState.round} / 5  <span className="mx-2">|</span>  Best of 5
                </p>
            ) : (
                <p className="text-center font-semibold text-slate-500 mb-4">Match Over!</p>
            )}

            <div className="text-center mb-6">
                <p className="text-4xl font-bold text-gray-800">
                    <span className="text-brand-primary">{battleState.score.user}</span> : <span>{battleState.score.ai}</span>
                </p>
                <p className="text-sm font-semibold text-slate-500">(You : AI)</p>
            </div>

            <div className="flex-grow flex items-center justify-around w-full px-4">
                <ChoiceDisplay label="Your Choice" choice={battleState.userChoice} isWinner={battleState.result === 'win'} />
                <ChoiceDisplay label="AI's Choice" choice={battleState.aiChoice} isWinner={battleState.result === 'lose'} isLoading={isLoading} />
            </div>

            <div className="w-full text-center min-h-[160px] flex flex-col justify-center items-center">
                {battleState.gameOver ? (
                     <div className="animate-in fade-in duration-500">
                        {battleState.matchResult === 'win' && <h2 className="text-4xl font-bold font-serif text-green-600 mb-2">You Won the Match!</h2>}
                        {battleState.matchResult === 'lose' && <h2 className="text-4xl font-bold font-serif text-red-600 mb-2">You Lost the Match!</h2>}
                        {battleState.matchResult === 'draw' && <h2 className="text-4xl font-bold font-serif text-slate-600 mb-2">It's a Draw!</h2>}
                        <p className="text-lg font-semibold text-gray-800 mb-4">You earned {battleState.pointsAwarded} points!</p>
                        <div className="flex justify-center gap-4">
                            <Button onClick={onExit} variant="secondary">Exit to Game Zone</Button>
                            <Button onClick={resetBattle}>Play Again</Button>
                        </div>
                    </div>
                ) : battleState.result ? (
                    <div className="animate-in fade-in duration-500">
                        <h2 className="text-2xl font-bold font-serif text-gray-800 mb-4">{resultText}</h2>
                        <Button onClick={handleNextRound}>Next Round</Button>
                    </div>
                ) : (
                    <>
                        <h2 className="text-2xl font-bold font-serif text-gray-800 mb-4">Make your move!</h2>
                        <div className="flex justify-center gap-4">
                            <ChoiceButton choice="rock" onClick={() => handlePlay('rock')} disabled={isLoading} />
                            <ChoiceButton choice="paper" onClick={() => handlePlay('paper')} disabled={isLoading} />
                            <ChoiceButton choice="scissors" onClick={() => handlePlay('scissors')} disabled={isLoading} />
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

const GuessTheVibeGame: React.FC<{
    currentUser: UserProfile;
    allProfiles: UserProfile[];
    onUpdatePoints: (points: number) => void;
}> = ({ currentUser, allProfiles, onUpdatePoints }) => {
    const [scenario, setScenario] = useState<GuessTheVibeScenario | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [userGuess, setUserGuess] = useState<string | null>(null);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [score, setScore] = useState(0);

    const otherUsers = useMemo(() => allProfiles.filter(p => p.id !== currentUser.id), [allProfiles, currentUser.id]);
    const profilesById = useMemo(() => new Map(allProfiles.map(p => [p.id, p])), [allProfiles]);

    const handleStartRound = useCallback(async () => {
        setIsLoading(true);
        setUserGuess(null);
        setIsCorrect(null);
        setScenario(null);

        try {
            const newScenario = await generateGuessTheVibeScenario(currentUser, otherUsers);
            setScenario(newScenario);
        } catch (error) {
            console.error("Failed to generate vibe scenario:", error);
            alert("Sorry, we couldn't create a new round right now. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }, [currentUser, otherUsers]);

    const handleGuess = (guess: string) => {
        if (!scenario) return;
        setUserGuess(guess);
        const correct = guess === scenario.correctVibe;
        setIsCorrect(correct);

        if (correct) {
            const points = 25;
            setScore(prev => prev + points);
            onUpdatePoints(points);
        }
    };

    const otherProfile = scenario ? profilesById.get(scenario.otherProfileId) : null;

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center text-center h-full">
                <SparklesIcon className="w-16 h-16 text-brand-primary animate-pulse" />
                <p className="mt-4 text-xl font-semibold text-gray-800">Creating a new scenario...</p>
            </div>
        );
    }
    
    if (!scenario || !otherProfile) {
        return (
            <div className="flex flex-col items-center justify-center text-center h-full">
                <h3 className="text-2xl font-bold font-serif text-gray-800">Guess the Vibe!</h3>
                <p className="mt-2 mb-6 max-w-sm text-slate-600">Read a conversation summary and guess the vibe to earn points.</p>
                <Button onClick={handleStartRound} leftIcon={<SparklesIcon />}>Start a Round</Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center h-full p-4">
            <p className="font-bold text-lg text-brand-primary mb-4">Your Score: {score}</p>

            <div className="w-full max-w-lg mx-auto text-center">
                <p className="text-slate-600 mb-2">Based on their profile, what was the vibe of your first chat with...</p>
                <div className="flex items-center justify-center gap-3 mb-4">
                    <img src={otherProfile.profilePicture} alt={otherProfile.name} className="w-12 h-12 rounded-full object-cover"/>
                    <h3 className="text-2xl font-bold font-serif text-gray-800">{otherProfile.name}?</h3>
                </div>
                
                <div className="p-4 bg-white rounded-xl border border-dashed border-brand-primary/30 mb-6">
                    <p className="font-semibold text-gray-800 mb-1">Conversation Summary:</p>
                    <p className="italic text-slate-700">"{scenario.conversationSummary}"</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    {scenario.vibeOptions.map(option => {
                        const isSelected = userGuess === option;
                        let buttonClass = 'bg-white hover:bg-gray-50';
                        if (userGuess) {
                            if (option === scenario.correctVibe) {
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
                                disabled={!!userGuess}
                                className={`!rounded-lg !text-gray-800 !font-semibold !py-4 h-full transition-all duration-300 border-2 ${buttonClass}`}
                            >
                                {option}
                            </Button>
                        );
                    })}
                </div>
                
                {isCorrect !== null && (
                    <div className="mt-6 animate-in fade-in">
                        <p className={`text-xl font-bold ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                            {isCorrect ? `Correct! You earned 25 points.` : `Not quite! The correct vibe was "${scenario.correctVibe}".`}
                        </p>
                        <Button onClick={handleStartRound} className="mt-4">Next Round</Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export const GameView: React.FC<GameViewProps> = ({ currentUser, allProfiles, onUpdateUserPoints, onRedeemPicks, isRedeeming, unlockedAchievements, claimedAchievements, onClaimAchievement, onBuyBadge, onEquipBadge, onStartChat, initialGame, onGameSelected, loadingAction }) => {
    const [boostTimeLeft, setBoostTimeLeft] = useState(0); // in seconds
    const timerRef = useRef<number | null>(null);
    const [activeGame, setActiveGame] = useState<'bubble' | 'memory' | 'rps' | 'guessTheVibe' | 'vibeWeaver' | 'aiOrHuman' | 'wouldYouRather' | 'twoTruthsAI' | 'guessThePrompt' | 'peaceKeeper'>('peaceKeeper');
    const [isRpsBattleMode, setIsRpsBattleMode] = useState(false);

    useEffect(() => {
        if (initialGame) {
            setActiveGame(initialGame as any);
            onGameSelected(); // Reset the state in the parent
        }
    }, [initialGame, onGameSelected]);

    // Timer effect for the boost
    useEffect(() => {
        if (boostTimeLeft > 0) {
            timerRef.current = window.setInterval(() => {
                setBoostTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [boostTimeLeft]);
    
    const handleGameEnd = useCallback((score: number) => {
        if (score > 0) {
            alert(`Game over! You earned ${score} points.`);
            onUpdateUserPoints(currentUser.id, score);
        }
    }, [currentUser.id, onUpdateUserPoints]);

    const GameTabButton: React.FC<{ onClick: () => void; isActive: boolean; children: React.ReactNode; icon: React.ReactNode; }> = ({ onClick, isActive, children, icon }) => (
        <button
            onClick={onClick}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 font-semibold rounded-t-lg transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
                isActive ? 'bg-brand-primary/5 text-brand-primary' : 'bg-transparent text-gray-500 hover:bg-brand-primary/5 hover:text-brand-primary'
            }`}
        >
            {icon}
            {children}
        </button>
    );
    
    if (isRpsBattleMode) {
        return (
            <div className="container mx-auto px-4 sm:px-6 py-8 h-full flex flex-col">
                <RPSBattleMode 
                    onExit={() => setIsRpsBattleMode(false)} 
                    onUpdatePoints={(points) => onUpdateUserPoints(currentUser.id, points)} 
                />
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 sm:px-6 py-8 h-full flex flex-col">
            <div className="text-center mb-8">
                <h2 className="text-4xl font-bold font-serif text-gray-800">Game Zone</h2>
                <p className="text-slate-500 mt-2 max-w-2xl mx-auto">Play games, earn points, and unlock more matches!</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-grow">
                {/* Game Area */}
                 <div className="lg:col-span-3 flex flex-col bg-brand-primary/5 rounded-2xl">
                    <div className="flex-shrink-0 flex overflow-x-auto no-scrollbar">
                        <GameTabButton isActive={activeGame === 'peaceKeeper'} onClick={() => setActiveGame('peaceKeeper')} icon={<PuzzlePieceIcon className="w-5 h-5"/>}>
                            Peace Keeper
                        </GameTabButton>
                        <GameTabButton isActive={activeGame === 'bubble'} onClick={() => setActiveGame('bubble')} icon={<SparklesIcon className="w-5 h-5"/>}>
                            Bubble Pop!
                        </GameTabButton>
                        <GameTabButton isActive={activeGame === 'memory'} onClick={() => setActiveGame('memory')} icon={<TrophyIcon className="w-5 h-5"/>}>
                            Vibe Match
                        </GameTabButton>
                        <GameTabButton isActive={activeGame === 'rps'} onClick={() => setActiveGame('rps')} icon={<HandRockIcon className="w-5 h-5"/>}>
                            RPS
                        </GameTabButton>
                         <GameTabButton isActive={activeGame === 'guessTheVibe'} onClick={() => setActiveGame('guessTheVibe')} icon={<LightBulbIcon className="w-5 h-5"/>}>
                            Guess the Vibe
                        </GameTabButton>
                         <GameTabButton isActive={activeGame === 'twoTruthsAI'} onClick={() => setActiveGame('twoTruthsAI')} icon={<PuzzlePieceIcon className="w-5 h-5"/>}>
                            AI 2 Truths & a Lie
                        </GameTabButton>
                        <GameTabButton isActive={activeGame === 'guessThePrompt'} onClick={() => setActiveGame('guessThePrompt')} icon={<PhotographIcon className="w-5 h-5"/>}>
                            Guess the Prompt
                        </GameTabButton>
                        <GameTabButton isActive={activeGame === 'vibeWeaver'} onClick={() => setActiveGame('vibeWeaver')} icon={<BookHeartIcon className="w-5 h-5"/>}>
                            Vibe Weaver
                        </GameTabButton>
                         <GameTabButton isActive={activeGame === 'aiOrHuman'} onClick={() => setActiveGame('aiOrHuman')} icon={<CpuChipIcon className="w-5 h-5"/>}>
                            AI or Human?
                        </GameTabButton>
                        <GameTabButton isActive={activeGame === 'wouldYouRather'} onClick={() => setActiveGame('wouldYouRather')} icon={<UsersIcon className="w-5 h-5"/>}>
                            Would You Rather?
                        </GameTabButton>
                    </div>
                    <div className="flex-grow p-4">
                        {activeGame === 'bubble' && <BubbleShooterGame onGameEnd={handleGameEnd} />}
                        {activeGame === 'memory' && <MemoryMatchGame onGameEnd={handleGameEnd} allProfiles={allProfiles} />}
                        {activeGame === 'rps' && <RockPaperScissorsGame onRoundEnd={(points) => onUpdateUserPoints(currentUser.id, points)} onStartBattleMode={() => setIsRpsBattleMode(true)} />}
                        {activeGame === 'guessTheVibe' && <GuessTheVibeGame currentUser={currentUser} allProfiles={allProfiles} onUpdatePoints={(points) => onUpdateUserPoints(currentUser.id, points)} />}
                        {activeGame === 'twoTruthsAI' && <TwoTruthsAIGame currentUser={currentUser} onUpdatePoints={(points) => onUpdateUserPoints(currentUser.id, points)} />}
                        {activeGame === 'guessThePrompt' && <GuessThePromptGame onUpdatePoints={(points) => onUpdateUserPoints(currentUser.id, points)} />}
                        {activeGame === 'vibeWeaver' && <VibeWeaverGame currentUser={currentUser} allProfiles={allProfiles} onUpdatePoints={(points) => onUpdateUserPoints(currentUser.id, points)} onStartChat={onStartChat} />}
                        {activeGame === 'aiOrHuman' && <AIOrHumanGame currentUser={currentUser} allProfiles={allProfiles} onUpdatePoints={(points) => onUpdateUserPoints(currentUser.id, points)} />}
                        {activeGame === 'wouldYouRather' && <WouldYouRatherGameComponent currentUser={currentUser} allProfiles={allProfiles} onUpdatePoints={(points) => onUpdateUserPoints(currentUser.id, points)} onStartChat={onStartChat} />}
                        {activeGame === 'peaceKeeper' && <PeaceKeeperGame onUpdatePoints={(points) => onUpdateUserPoints(currentUser.id, points)} />}
                    </div>
                </div>
            </div>
        </div>
    );
};