import React, { useMemo } from 'react';
import { UserProfile, DailyBriefing, Conversation, WeeklyGoal } from '../types';
import { SparklesIcon, HeartIcon, ChatBubbleLeftRightIcon, LightBulbIcon, TrophyIcon, CheckCircleIcon, PencilIcon, ArrowRightIcon, BookHeartIcon, ShieldCheckIcon, PhotographIcon, UsersIcon, CalendarDaysIcon, CpuChipIcon, TwitterIcon, InstagramIcon, FacebookIcon, PuzzlePieceIcon } from './IconComponents';
import { Button } from './Button';
import { CircularProgress } from './IconComponents';
import { FeatureSpotlightCard } from './FeatureSpotlightCard';

type View = 'home' | 'matches' | 'chats' | 'coach' | 'game' | 'journal' | 'store';

interface HomeViewProps {
    currentUser: UserProfile;
    briefing: DailyBriefing | null;
    isBriefingLoading: boolean;
    dailyPicks: UserProfile[];
    isFetchingPicks: boolean;
    conversations: Conversation[];
    allProfiles: UserProfile[];
    onViewChange: (view: View) => void;
    onSelectConversation: (id: string) => void;
    onOpenNudgeModal: () => void;
    setMatchesView: (view: 'discover' | 'explore') => void;
    onViewMyProfile: () => void;
    personalizedGreeting: string;
    weeklyGoal: WeeklyGoal | null;
    onCompleteGoal: () => void;
    onSetInitialCoachModal: (modal: string) => void;
    onSetInitialGame: (game: string) => void;
}

const HomeCard: React.FC<{
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
    className?: string;
    cta?: React.ReactNode;
}> = ({ title, icon, children, className = '', cta }) => (
    <div className={`bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg flex flex-col h-full border border-white/50 ${className}`}>
        <div className="p-4 flex items-center gap-3">
            <div className="text-brand-primary">{icon}</div>
            <h3 className="font-bold text-deep-teal">{title}</h3>
        </div>
        <div className="p-4 pt-0 flex-grow flex flex-col">
            {children}
        </div>
        {cta && <div className="p-4 pt-0 mt-auto">{cta}</div>}
    </div>
);


const WeeklyGoalWidget: React.FC<{
    goal: WeeklyGoal;
    onComplete: () => void;
    onNavigate: () => void;
}> = ({ goal, onComplete, onNavigate }) => {
    return (
        <div className={`p-6 rounded-2xl shadow-xl transition-all duration-500 ${goal.isComplete ? 'bg-gradient-to-br from-brand-cream to-brand-secondary/30' : 'bg-gradient-to-br from-brand-primary to-brand-secondary'}`}>
            <div className="flex items-start gap-4">
                <span className="text-4xl mt-1">{goal.isComplete ? '🎉' : goal.emoji}</span>
                <div className="flex-1">
                    <h3 className={`font-bold font-serif text-2xl ${goal.isComplete ? 'text-brand-secondary' : 'text-white'}`}>
                        {goal.isComplete ? "Goal Complete!" : "Goal of the Week"}
                    </h3>
                    <p className={`mt-1 ${goal.isComplete ? 'text-deep-teal/80' : 'text-white/90'}`}>{goal.isComplete ? `Great job on completing your goal: "${goal.title}"` : goal.title}</p>
                </div>
                {goal.isComplete && <CheckCircleIcon className="w-10 h-10 text-brand-secondary flex-shrink-0" />}
            </div>
            {!goal.isComplete && (
                <div className="mt-4 pt-4 border-t border-white/30">
                    <p className="text-sm text-white/90 mb-4">{goal.description}</p>
                    <div className="flex gap-2">
                        <Button onClick={onNavigate} className="!bg-white !text-brand-primary flex-1">Let's Go</Button>
                        <Button onClick={onComplete} variant="ghost" className="!text-white hover:!bg-white/20 flex-1">Mark as Done</Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export const HomeView: React.FC<HomeViewProps> = ({
    currentUser,
    briefing,
    isBriefingLoading,
    dailyPicks,
    isFetchingPicks,
    conversations,
    allProfiles,
    onViewChange,
    onSelectConversation,
    onOpenNudgeModal,
    setMatchesView,
    onViewMyProfile,
    personalizedGreeting,
    weeklyGoal,
    onCompleteGoal,
    onSetInitialCoachModal,
    onSetInitialGame,
}) => {
    const unreadConversations = conversations.filter(c => c.messages.some(m => m.status !== 'read' && m.senderId !== currentUser.id));
    const recentConversations = [...conversations]
        .filter(c => c.messages.length > 0)
        .sort((a, b) => new Date(b.messages[b.messages.length-1].timestamp).getTime() - new Date(a.messages[a.messages.length-1].timestamp).getTime())
        .slice(0, 4);

    const profilesById = useMemo(() => new Map(allProfiles.map(p => [p.id, p])), [allProfiles]);
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    const hasStalledConversations = conversations.some(c => {
        if (c.messages.length < 4 || c.messages.length > 20) return false;
        const lastMessage = c.messages[c.messages.length - 1];
        return lastMessage.senderId !== currentUser.id && new Date(lastMessage.timestamp) < threeDaysAgo;
    });
    
    const completeness = {
        bio: currentUser.bio.length > 50 ? 30 : 0,
        story: currentUser.story.length > 100 ? 30 : 0,
        photos: Math.min(currentUser.photos.length / 3, 1) * 40,
    };
    const totalScore = Math.round(completeness.bio + completeness.story + completeness.photos);
    const isProfileIncomplete = totalScore < 100;

    const handleGoalNavigate = () => {
        if (!weeklyGoal) return;
        switch (weeklyGoal.featureTarget) {
            case 'PROFILE': onViewMyProfile(); break;
            case 'MATCHES': setMatchesView('explore'); onViewChange('matches'); break;
            case 'CHATS': onViewChange('chats'); break;
            case 'COACH': onViewChange('coach'); break;
        }
    };
    
    const getCompletenessSuggestion = () => {
        if (completeness.bio === 0) return { text: "Write a bit more in your bio.", action: onViewMyProfile };
        if (completeness.story === 0) return { text: "Share your story to connect more.", action: onViewMyProfile };
        if (currentUser.photos.length < 3) return { text: `Add ${3 - currentUser.photos.length} more photo(s).`, action: onViewMyProfile };
        return null;
    }
    const completenessSuggestion = getCompletenessSuggestion();

    const spotlightFeatures = useMemo(() => [
        // Sunday
        {
            title: 'Vibe Weaver',
            description: "Craft a collaborative story with a match and see how your vibes align.",
            icon: <BookHeartIcon className="w-8 h-8 text-white"/>,
            action: () => {
                onSetInitialGame('vibeWeaver');
                onViewChange('game');
            }
        },
        // Monday
        {
            title: 'First Message Auditor',
            description: "Get AI feedback on your opening line before you send it to make a great impression.",
            icon: <ShieldCheckIcon className="w-8 h-8 text-white"/>,
            action: () => {
                onSetInitialCoachModal('auditor');
                onViewChange('coach');
            }
        },
        // Tuesday
        {
            title: 'AI Photo Analyzer',
            description: "Not sure which photos to use? Let our AI analyze them and give you feedback.",
            icon: <PhotographIcon className="w-8 h-8 text-white"/>,
            action: () => {
                onSetInitialCoachModal('photoAnalyzer');
                onViewChange('coach');
            }
        },
        // Wednesday
        {
            title: 'Peace Keeper Game',
            description: "Practice turning harsh messages into constructive conversations and earn points for your empathy.",
            icon: <PuzzlePieceIcon className="w-8 h-8 text-white"/>,
            action: () => {
                onSetInitialGame('peaceKeeper');
                onViewChange('game');
            }
        },
        // Thursday
        {
            title: 'AI or Human?',
            description: "Test your intuition! Can you spot the profile that was completely generated by AI?",
            icon: <CpuChipIcon className="w-8 h-8 text-white"/>,
            action: () => {
                onSetInitialGame('aiOrHuman');
                onViewChange('game');
            }
        },
        // Friday
        {
            title: 'AI Date Planner',
            description: "Plan the perfect date. Get personalized ideas based on interests, budget, and location.",
            icon: <CalendarDaysIcon className="w-8 h-8 text-white"/>,
            action: () => {
                onSetInitialCoachModal('planner');
                onViewChange('coach');
            }
        },
        // Saturday
        {
            title: 'Would You Rather?',
            description: "Play a fun game of 'Would You Rather?' against a potential match to see how you compare.",
            icon: <UsersIcon className="w-8 h-8 text-white"/>,
            action: () => {
                onSetInitialGame('wouldYouRather');
                onViewChange('game');
            }
        }
    ], [onViewChange, onSetInitialCoachModal, onSetInitialGame]);

    const dayOfWeek = new Date().getDay();
    const todaySpotlight = spotlightFeatures[dayOfWeek];

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl sm:text-4xl font-bold font-serif text-deep-teal mb-2">{personalizedGreeting || `Welcome back, ${currentUser.name}!`}</h1>
            <p className="text-slate-500 mb-8">Here's your personalized dashboard for today.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                {todaySpotlight && (
                    <div className="md:col-span-2 lg:col-span-3">
                        <FeatureSpotlightCard 
                            icon={todaySpotlight.icon}
                            title={todaySpotlight.title}
                            description={todaySpotlight.description}
                            onAction={todaySpotlight.action}
                        />
                    </div>
                )}

                {weeklyGoal && (
                    <div className="md:col-span-2 lg:col-span-3">
                        <WeeklyGoalWidget goal={weeklyGoal} onComplete={onCompleteGoal} onNavigate={handleGoalNavigate} />
                    </div>
                )}
                
                {isProfileIncomplete && (
                     <HomeCard title="Profile Completeness" icon={<TrophyIcon className="w-6 h-6"/>} className="lg:row-span-2">
                        <div className="flex-grow flex flex-col items-center justify-center text-center">
                             <CircularProgress progress={totalScore} className="w-32 h-32" strokeWidth={10}>
                                <span className="text-3xl font-bold text-deep-teal">{totalScore}%</span>
                            </CircularProgress>
                            <p className="font-semibold text-deep-teal mt-4">Almost there!</p>
                            {completenessSuggestion && (
                                <p className="text-sm text-slate-500 mt-1">{completenessSuggestion.text}</p>
                            )}
                        </div>
                        {completenessSuggestion?.action && (
                            <Button variant="secondary" onClick={completenessSuggestion.action} className="w-full mt-4">
                                Improve Profile
                            </Button>
                        )}
                    </HomeCard>
                )}

                <HomeCard title="Daily Picks" icon={<SparklesIcon className="w-6 h-6"/>}>
                     {isFetchingPicks ? (
                        <div className="flex-grow flex items-center justify-center text-slate-500">Loading...</div>
                    ) : dailyPicks.length > 0 ? (
                        <div className="flex-grow flex flex-col justify-between">
                            <p className="text-sm text-slate-600 mb-4">Your top AI-curated matches for today.</p>
                            <div className="flex -space-x-4 justify-center">
                                {dailyPicks.slice(0, 3).map(p => (
                                    <img key={p.id} src={p.profilePicture} alt={p.name} className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md"/>
                                ))}
                            </div>
                        </div>
                    ) : (
                         <div className="flex-grow flex items-center justify-center text-center">
                            <p className="text-slate-500 text-sm">Your daily picks will appear here tomorrow. Check out the explore tab for more!</p>
                        </div>
                    )}
                     <Button variant="secondary" onClick={() => { setMatchesView('explore'); onViewChange('matches'); }} className="w-full mt-auto">
                        View All Picks
                    </Button>
                </HomeCard>

                <HomeCard title="Recent Chats" icon={<ChatBubbleLeftRightIcon className="w-6 h-6"/>} className="lg:row-span-2">
                     <div className="flex-grow space-y-2 -mx-2">
                        {recentConversations.length > 0 ? (
                            recentConversations.map(conv => {
                               const otherId = conv.participantIds.find(id => id !== currentUser.id);
                               const otherUser = otherId ? profilesById.get(otherId) : null;
                               const isUnread = unreadConversations.some(uc => uc.id === conv.id);
                               if (!otherUser) return null;
                               return (
                                   <button key={conv.id} onClick={() => onSelectConversation(conv.id)} className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-brand-cream/50 transition-colors">
                                       <div className="relative">
                                          <img src={otherUser.profilePicture} alt={otherUser.name} className="w-12 h-12 rounded-full object-cover" />
                                          {isUnread && <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-brand-primary ring-2 ring-white" />}
                                       </div>
                                       <div className="text-left flex-1 overflow-hidden">
                                           <p className="font-semibold text-deep-teal truncate">{otherUser.name}</p>
                                           <p className={`text-sm truncate ${isUnread ? 'text-slate-800 font-semibold' : 'text-slate-500'}`}>{conv.messages[conv.messages.length - 1]?.text || '...'}</p>
                                       </div>
                                   </button>
                               )
                           })
                        ) : (
                             <div className="flex-grow flex items-center justify-center text-center">
                                <p className="text-slate-500 text-sm">No recent conversations. Find a match and say hello!</p>
                            </div>
                        )}
                    </div>
                     <Button variant="secondary" onClick={() => onViewChange('chats')} className="w-full mt-auto">
                        View All Chats <span className="ml-2 inline-flex items-center justify-center bg-brand-primary text-white text-xs font-bold rounded-full w-5 h-5">{unreadConversations.length}</span>
                    </Button>
                </HomeCard>

                 {isBriefingLoading ? (
                    <>
                        <div className="bg-white rounded-xl shadow-md p-4 h-32 animate-pulse"></div>
                        <div className="bg-white rounded-xl shadow-md p-4 h-32 animate-pulse"></div>
                    </>
                ) : briefing && (
                    <>
                         <HomeCard title="Profile Tip" icon={<PencilIcon className="w-6 h-6"/>}>
                             <p className="text-sm text-slate-600">{briefing.profileTip}</p>
                         </HomeCard>
                         <HomeCard title="Conversation Starter" icon={<LightBulbIcon className="w-6 h-6"/>}>
                            <p className="text-sm text-slate-600 italic">"{briefing.conversationStarter}"</p>
                         </HomeCard>
                    </>
                )}
                
                {hasStalledConversations && (
                    <HomeCard title="Reconnect" icon={<LightBulbIcon className="w-6 h-6"/>}>
                         <div className="flex-grow flex flex-col justify-center text-center">
                            <p className="text-slate-500 text-sm mb-3">Some chats have gone quiet. Let AI help you get things going again!</p>
                        </div>
                        <Button variant="secondary" onClick={onOpenNudgeModal}>Get Nudges</Button>
                    </HomeCard>
                )}

                 <HomeCard title="AI Coach" icon={<SparklesIcon className="w-6 h-6"/>} className="bg-gradient-to-br from-brand-primary/5 to-brand-secondary/10">
                    <div className="flex-grow flex flex-col justify-center text-center">
                        <p className="text-slate-600 text-sm mb-4">Ready to improve your profile or plan a date? Your AI assistant is here to help.</p>
                    </div>
                    <Button onClick={() => onViewChange('coach')}>Visit Coach <ArrowRightIcon className="w-4 h-4 ml-2"/></Button>
                </HomeCard>

            </div>

             <footer className="text-center py-8 mt-12 border-t border-gray-200">
                <p className="text-gray-500 text-sm">&copy; {new Date().getFullYear()} SoulMate AI. All rights reserved.</p>
                <div className="flex justify-center mt-4 space-x-6">
                    <a href="#" className="text-slate-500 hover:text-brand-primary transition-colors" aria-label="Twitter"><TwitterIcon className="w-5 h-5" /></a>
                    <a href="#" className="text-slate-500 hover:text-brand-primary transition-colors" aria-label="Instagram"><InstagramIcon className="w-5 h-5" /></a>
                    <a href="#" className="text-slate-500 hover:text-brand-primary transition-colors" aria-label="Facebook"><FacebookIcon className="w-5 h-5" /></a>
                </div>
            </footer>
        </div>
    );
};