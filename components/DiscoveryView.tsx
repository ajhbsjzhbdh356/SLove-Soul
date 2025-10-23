import React from 'react';
import { UserProfile } from '../types';
import { SwipeableProfileCard } from './SwipeableProfileCard';
import { RewindIcon, CloseIcon, HeartIcon, StarIcon, BoltIcon, ClockIcon } from './IconComponents';

type View = 'home' | 'matches' | 'chats' | 'coach' | 'game' | 'journal' | 'store';

interface DiscoveryViewProps {
  users: UserProfile[];
  onSwipe: (userId: number, direction: 'left' | 'right' | 'up') => void;
  onRewind: () => void;
  canRewind: boolean;
  isRewinding: boolean;
  onViewProfile: (id: number) => void;
  compatibilityScores: Record<number, number | 'loading'>;
  onViewChange: (view: View) => void;
  hasSwipes: boolean;
  timeUntilReset: string;
  currentUserPoints: number;
}

const ActionButton: React.FC<{
    onClick: () => void;
    children: React.ReactNode;
    className?: string;
    disabled?: boolean;
    size?: 'small' | 'large';
    title?: string;
}> = ({ onClick, children, className = '', disabled = false, size = 'large', title }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        title={title}
        className={`rounded-full flex items-center justify-center shadow-lg transition-all duration-200 transform hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${
            size === 'large' ? 'w-16 h-16 sm:w-20 sm:h-20' : 'w-12 h-12 sm:w-14 sm:h-14'
        } ${className}`}
        aria-disabled={disabled}
    >
        {children}
    </button>
);


export const DiscoveryView: React.FC<DiscoveryViewProps> = ({ users, onSwipe, onRewind, canRewind, isRewinding, onViewProfile, compatibilityScores, onViewChange, hasSwipes, timeUntilReset, currentUserPoints }) => {
    const currentUser = users.length > 0 ? users[0] : null;
    const nextUser = users.length > 1 ? users[1] : null;

    const handleSwipe = (direction: 'left' | 'right' | 'up') => {
        if (!currentUser) return;
        onSwipe(currentUser.id, direction);
    };

    const RewindSpinner = () => (
        <div className="w-6 h-6 sm:w-7 sm:h-7 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
    );
    
    const REWIND_COST = 25;
    const canAffordRewind = currentUserPoints >= REWIND_COST;

    return (
        <div className="flex flex-col items-center justify-between flex-grow h-full max-h-[calc(100vh-250px)] pb-4">
            <div className="relative flex-grow flex items-center justify-center w-full max-w-sm min-h-[500px]">
                {users.length > 0 && hasSwipes ? (
                    <>
                        {nextUser && (
                           <div className="absolute w-full h-full max-h-[500px] scale-95 top-4">
                                <SwipeableProfileCard
                                    key={nextUser.id}
                                    profile={nextUser}
                                    onSwipe={() => {}}
                                    onViewProfile={() => {}}
                                    active={false}
                                    compatibilityScore={compatibilityScores[nextUser.id]}
                                />
                            </div>
                        )}
                        {currentUser && (
                            <div className="absolute w-full h-full max-h-[500px]">
                                <SwipeableProfileCard
                                    key={currentUser.id}
                                    profile={currentUser}
                                    onSwipe={handleSwipe}
                                    onViewProfile={onViewProfile}
                                    active={hasSwipes}
                                    compatibilityScore={compatibilityScores[currentUser.id]}
                                />
                            </div>
                        )}
                    </>
                ) : !hasSwipes ? (
                     <div className="text-center p-8 bg-white/50 backdrop-blur-sm rounded-2xl shadow-lg">
                        <ClockIcon className="w-16 h-16 mx-auto text-deep-teal/80 mb-4" />
                        <h3 className="text-2xl font-bold font-serif text-deep-teal">You're out of swipes!</h3>
                        <p className="text-slate-600 mt-2">You've used all your swipes for today. Come back tomorrow for more!</p>
                        <p className="mt-4 font-semibold text-brand-primary">Swipes reset in {timeUntilReset}.</p>
                    </div>
                ) : (
                    <div className="text-center p-8 bg-white/50 backdrop-blur-sm rounded-2xl shadow-lg">
                        <h3 className="text-2xl font-bold font-serif text-deep-teal">That's everyone for now!</h3>
                        <p className="text-slate-600 mt-2">Come back later for new profiles or explore matches you've already liked.</p>
                    </div>
                )}
            </div>

            <div className="flex justify-center items-center space-x-3 sm:space-x-4 mt-6">
                <ActionButton 
                    onClick={onRewind} 
                    disabled={!canRewind || isRewinding || !hasSwipes || !canAffordRewind}
                    size="small" 
                    className="bg-white text-yellow-500 shadow-yellow-500/30"
                    title={!canAffordRewind ? `Not enough points for Rewind (${currentUserPoints}/${REWIND_COST})` : `Rewind (${REWIND_COST} points)`}
                >
                     {isRewinding ? <RewindSpinner /> : <RewindIcon className="w-6 h-6 sm:w-7 sm:h-7" />}
                </ActionButton>
                <ActionButton onClick={() => handleSwipe('left')} disabled={!currentUser || !hasSwipes} size="large" className="bg-white text-red-500 shadow-red-500/30">
                    <CloseIcon className="w-8 h-8 sm:w-10 sm:h-10" />
                </ActionButton>
                <ActionButton onClick={() => handleSwipe('up')} disabled={!currentUser || !hasSwipes} size="small" className="bg-white text-blue-500 shadow-blue-500/30">
                    <StarIcon className="w-7 h-7 sm:w-8 sm:h-8" />
                </ActionButton>
                <ActionButton onClick={() => handleSwipe('right')} disabled={!currentUser || !hasSwipes} size="large" className="bg-white text-green-500 shadow-green-500/30">
                    <HeartIcon className="w-8 h-8 sm:w-10 sm:h-10" />
                </ActionButton>
                <ActionButton onClick={() => onViewChange('store')} size="small" className="bg-white text-purple-500 shadow-purple-500/30">
                    <BoltIcon className="w-6 h-6 sm:w-7 sm:h-7" />
                </ActionButton>
            </div>
        </div>
    );
};