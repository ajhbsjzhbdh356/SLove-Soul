import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ProfileCard } from './components/ProfileCard';
import { ProfileDetail } from './components/ProfileDetail';
import { ChatView } from './components/ChatView';
import { ChatStarterModal } from './components/ChatStarterModal';
import { useUserData } from './hooks/useUserData';
import { UserProfile, AIFilterCriteria, ConnectionNudge, DailyBriefing, WeeklyGoal, Conversation, SharedMemory } from './types';
import { AISearchBar } from './components/FilterBar';
import { AICoachView } from './components/AICoachView';
import { getInitialAppData, parseSearchQuery, findBlindDateMatch, generateCompatibilityReport } from './services/geminiService';
import { DiscoveryView } from './components/DiscoveryView';
import { AIBlindDateSection } from './components/AIBlindDateSection';
import { MatchExplanationModal } from './components/MatchExplanationModal';
import { ConnectionNudgeModal } from './components/ConnectionNudgeModal';
import { HomeView } from './components/HomeView';
import { GameView } from './components/GameView';
import { AIJournalView } from './components/AIJournalView';
import { useAuth } from './hooks/useAuth';
import { VideoCallView } from './components/VideoCallView';
import { OnboardingModal } from './components/OnboardingModal';
import { PointsStore } from './components/PointsStore';
import { useSwipeLimit } from './hooks/useSwipeLimit';

type View = 'home' | 'matches' | 'chats' | 'coach' | 'game' | 'journal' | 'store';

const SegmentedControlButton: React.FC<{
  isActive: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ isActive, onClick, children }) => {
  const baseClasses = "px-6 py-2 rounded-full font-semibold transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary";
  const activeClasses = "bg-brand-primary text-white shadow-md";
  const inactiveClasses = "bg-transparent text-slate-600 hover:text-brand-primary";

  return (
      <button onClick={onClick} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}>
          {children}
      </button>
  )
}

const ProfileCardSkeleton: React.FC = () => (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden animate-pulse">
        <div className="bg-gray-300 w-full h-64"></div>
        <div className="p-5">
            <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
            <div className="h-10 bg-gray-300 rounded w-full mb-4"></div>
            <div className="h-9 bg-gray-300 rounded-lg w-full"></div>
        </div>
    </div>
);

// --- Rate Limiting for Compatibility Checks ---
const COMPATIBILITY_CHECK_LIMIT = 5;
const COMPATIBILITY_CHECK_WINDOW_MS = 60 * 60 * 1000; // 1 hour

const getCompatibilityChecks = (): number[] => {
  try {
    const stored = localStorage.getItem('compatibilityChecks');
    if (!stored) return [];
    const checks = JSON.parse(stored);
    return Array.isArray(checks) ? checks : [];
  } catch (e) {
    return [];
  }
};

const canCheckCompatibility = (): boolean => {
  const checks = getCompatibilityChecks();
  const now = Date.now();
  const recentChecks = checks.filter(timestamp => now - timestamp < COMPATIBILITY_CHECK_WINDOW_MS);
  localStorage.setItem('compatibilityChecks', JSON.stringify(recentChecks)); // Prune old checks
  return recentChecks.length < COMPATIBILITY_CHECK_LIMIT;
};

const recordCompatibilityCheck = () => {
  const checks = getCompatibilityChecks();
  const now = Date.now();
  checks.push(now);
  localStorage.setItem('compatibilityChecks', JSON.stringify(checks));
};
// --- End Rate Limiting ---


export const AuthenticatedApp: React.FC = () => {
  const { user: currentUser, logout } = useAuth();
  
  const userData = useUserData(currentUser!); 
  const { hasSwipes, recordSwipe, timeUntilReset, addSwipes } = useSwipeLimit();

  const [view, setView] = useState<View>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [chatStarterProfile, setChatStarterProfile] = useState<UserProfile | null>(null);
  const [aiFilters, setAiFilters] = useState<AIFilterCriteria | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [filteredProfiles, setFilteredProfiles] = useState<UserProfile[] | null>(null);
  const [isFindingBlindDate, setIsFindingBlindDate] = useState(false);
  const [explainingMatchProfile, setExplainingMatchProfile] = useState<UserProfile | null>(null);
  const [isNudgeModalOpen, setIsNudgeModalOpen] = useState(false);
  const [matchesView, setMatchesView] = useState<'discover' | 'explore'>('discover');
  const [swipedUserIds, setSwipedUserIds] = useState<Set<number>>(new Set());
  const [lastSwiped, setLastSwiped] = useState<{ userId: number; wasLiked: boolean; } | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(currentUser?.isNewUser ?? false);
  const [isRewinding, setIsRewinding] = useState(false);
  
  const [initialAppData, setInitialAppData] = useState<{
      greeting: string;
      briefing: DailyBriefing;
      weeklyGoal: WeeklyGoal;
      dailyPickIds: number[];
  } | null>(null);
  const [isAppLoading, setIsAppLoading] = useState(true);

  const [activeCall, setActiveCall] = useState<{ conversation: Conversation; currentUser: UserProfile; otherParticipant: UserProfile; } | null>(null);

  const [compatibilityScores, setCompatibilityScores] = useState<Record<number, number | 'loading'>>({});
  
  const [initialCoachModal, setInitialCoachModal] = useState<string | null>(null);
  const [initialGame, setInitialGame] = useState<string | null>(null);


  useEffect(() => {
    const fetchInitialData = async () => {
        if (!currentUser || currentUser.isNewUser) {
            setIsAppLoading(false);
            return;
        };
        setIsAppLoading(true);
        try {
            const data = await getInitialAppData(currentUser, userData.conversations, userData.profiles);
            setInitialAppData({
                ...data,
                weeklyGoal: { ...data.weeklyGoal, isComplete: false },
            });
        } catch (error) {
            console.error("Failed to fetch initial app data:", error);
             setInitialAppData({
                greeting: `Welcome, ${currentUser.name}!`,
                briefing: { profileTip: "Try adding a new photo to your profile.", conversationStarter: "Ask about someone's favorite childhood memory." },
                weeklyGoal: { title: "Explore your matches", description: "Take a look at the profiles in the explore tab.", emoji: "💖", featureTarget: 'MATCHES', isComplete: false },
                dailyPickIds: [],
            });
        } finally {
            setIsAppLoading(false);
        }
    };

    if(currentUser && (userData.profiles.length > 0 || userData.conversations.length > 0) && !currentUser.isNewUser) {
        fetchInitialData();
    } else if (!currentUser?.isNewUser) {
        setIsAppLoading(false);
    }
  }, [currentUser, userData.conversations.length, userData.profiles.length]);

  const allProfilesForViews = useMemo(() => [currentUser!, ...userData.profiles], [currentUser, userData.profiles]);
  const profilesForDiscovery = useMemo(() => userData.profiles.filter(p => !swipedUserIds.has(p.id)), [userData.profiles, swipedUserIds]);
  
  useEffect(() => {
    const fetchScoresSequentially = async () => {
      if (view === 'matches' && matchesView === 'discover' && profilesForDiscovery.length > 0 && currentUser) {
        const profilesToScore = profilesForDiscovery.slice(0, 5);
        for (const profile of profilesToScore) {
          if (compatibilityScores[profile.id] === undefined) {
            
            if (!canCheckCompatibility()) {
                setCompatibilityScores(prev => ({ ...prev, [profile.id]: -2 })); // -2 signifies rate limit
                continue; // Continue to next profile, showing rate limit for all subsequent ones
            }

            let shouldFetch = false;
            setCompatibilityScores(prev => {
                if (prev[profile.id] === undefined) {
                    shouldFetch = true;
                    return { ...prev, [profile.id]: 'loading' };
                }
                return prev;
            });

            if (shouldFetch) {
                recordCompatibilityCheck(); // Record the check *before* making the call
                try {
                    const report = await generateCompatibilityReport(currentUser, profile);
                    setCompatibilityScores(prev => ({ ...prev, [profile.id]: report.score }));
                } catch (error) {
                    console.error(`Failed to get compatibility score for profile ${profile.id}`, error);
                    setCompatibilityScores(prev => ({ ...prev, [profile.id]: -1 }));
                }
                await new Promise(resolve => setTimeout(resolve, 800));
            }
          }
        }
      }
    };
    fetchScoresSequentially();
  // We disable the exhaustive-deps rule here intentionally. Adding `compatibilityScores` would cause
  // an infinite loop. The logic inside is designed to be idempotent and only fetch missing scores,
  // primarily driven by changes in `profilesForDiscovery`.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, matchesView, profilesForDiscovery, currentUser]);


  const handleViewChange = (newView: View) => {
      setView(newView);
      if (newView !== 'chats') setActiveConversationId(null);
      if (newView !== 'matches') userData.selectProfile(null);
  };
  
  const handleStartChat = (otherProfile: UserProfile) => {
    setSwipedUserIds(prev => new Set(prev).add(otherProfile.id));
    userData.getOrCreateConversation(otherProfile.id).then(conversationId => {
        const conversation = userData.conversations.find(c => c.id === conversationId);
        if (conversation && conversation.messages.length > 0) {
            setActiveConversationId(conversationId);
            userData.markConversationAsRead(conversationId);
            setView('chats');
        } else {
            setChatStarterProfile(otherProfile);
        }
    });
  };
  
  const handleViewMyProfile = () => {
      userData.selectProfile(currentUser!.id);
      setView('matches');
  };
  
  const handleOnboardingComplete = (finalProfileData: Partial<UserProfile>) => {
    userData.updateProfile(currentUser!.id, { ...finalProfileData, isNewUser: false });
    setShowOnboarding(false);
  };
  
  const handleSkipOnboarding = () => {
    userData.updateProfile(currentUser!.id, { isNewUser: false });
    setShowOnboarding(false);
  };

  const handleSendMessageFromModal = async (messageText: string, isPriority: boolean) => {
    if (!chatStarterProfile) return;
    const conversationId = await userData.getOrCreateConversation(chatStarterProfile.id);
    await userData.sendMessage(conversationId, { 
        senderId: currentUser!.id, 
        text: messageText, 
        status: 'sent',
        isPriority
    });
    setChatStarterProfile(null);
    setActiveConversationId(conversationId);
    setView('chats');
  };
  
  const handleSelectConversation = (conversationId: string) => {
      userData.markConversationAsRead(conversationId);
      setActiveConversationId(conversationId);
      setView('chats');
  }
  
  const handleSwipe = async (userId: number, direction: 'left' | 'right' | 'up') => {
    if (!hasSwipes) {
      console.log("Out of swipes!");
      return;
    }
    // The swipe animation is fire-and-forget. We optimistically update the UI.
    // The data action might fail (e.g., not enough points), and the user will get an alert.
    setSwipedUserIds(prev => new Set(prev).add(userId));
    setLastSwiped({ userId, wasLiked: userData.likedProfiles.has(userId) });

    recordSwipe();

    if (direction === 'up') {
        await userData.toggleSuperLike(userId);
    } else if (direction === 'right') {
        if (!userData.likedProfiles.has(userId)) {
            await userData.toggleLike(userId);
        }
    } else { // left
        if (userData.likedProfiles.has(userId)) {
            await userData.toggleLike(userId);
        }
    }
  };

  const handleRewind = async () => {
    if (!lastSwiped || isRewinding) return;

    setIsRewinding(true);
    // Rewind is now free. The rewindSwipe function no longer deducts points.
    const success = await userData.rewindSwipe(); 
    
    if (success) { // This will always be true for a logged-in user
        // This logic restores the like state to what it was before the last swipe.
        if (lastSwiped.wasLiked !== userData.likedProfiles.has(lastSwiped.userId)) {
            await userData.toggleLike(lastSwiped.userId);
        }
        
        setSwipedUserIds(prev => {
            const newSet = new Set(prev);
            newSet.delete(lastSwiped.userId);
            return newSet;
        });
        addSwipes(1); // Refund a swipe
        setLastSwiped(null);
    }
    // No 'else' block is needed as the rewind feature is now free and should not fail.

    setIsRewinding(false);
};

  const handleExplainMatch = (profileId: number) => {
    const profileToExplain = userData.profiles.find(p => p.id === profileId);
    if(profileToExplain) setExplainingMatchProfile(profileToExplain);
  };

  const handleSearch = async (query: string) => {
    setIsSearching(true);
    setFilteredProfiles(null); 
    try {
        const filters = await parseSearchQuery(query);
        setAiFilters(filters);

        const newFilteredProfiles = userData.profiles.filter(profile => {
            if (filters.minAge && profile.age < filters.minAge) return false;
            if (filters.maxAge && profile.age > filters.maxAge) return false;
            if (filters.religion && !profile.religion.toLowerCase().includes(filters.religion.toLowerCase())) return false;
            if (filters.cities && filters.cities.length > 0 && !filters.cities.some(city => profile.city.toLowerCase().includes(city.toLowerCase()))) return false;
            if (filters.professions && filters.professions.length > 0 && !filters.professions.some(prof => profile.profession.toLowerCase().includes(prof.toLowerCase()))) return false;
            if (filters.keywords && filters.keywords.length > 0) {
                const profileText = `${profile.bio} ${profile.story} ${profile.interestTags?.join(' ')}`.toLowerCase();
                if (!filters.keywords.every(kw => profileText.includes(kw.toLowerCase()))) {
                    return false;
                }
            }
            return true;
        });
        setFilteredProfiles(newFilteredProfiles);
    } catch (error) {
        console.error("Failed to parse search query:", error);
        setAiFilters(null);
    } finally {
        setIsSearching(false);
    }
  };
  
   const handleStartBlindDate = async () => {
    if (!currentUser) return;
    setIsFindingBlindDate(true);
    try {
        const availableUsers = userData.profiles.filter(p => !userData.blindDateHistory.has(String(p.id)));
        const { matchId, introMessage } = await findBlindDateMatch(currentUser, availableUsers);
        if (matchId) {
            const conversationId = await userData.startBlindDateConversation(matchId, introMessage);
            setActiveConversationId(conversationId);
            setView('chats');
        } else {
            alert("Couldn't find a suitable blind date match right now. Try again later!");
        }
    } catch (error) {
        console.error("Blind date failed", error);
        alert("An error occurred while starting a blind date.");
    } finally {
        setIsFindingBlindDate(false);
    }
  };

  const handleClearSearch = () => {
    setAiFilters(null);
    setFilteredProfiles(null);
  };
  
  const handleStartCall = (conversation: Conversation) => {
    const otherParticipant = userData.profiles.find(p => p.id === conversation.participantIds.find(id => id !== currentUser!.id));
    if (currentUser && otherParticipant) {
      userData.updateConversation(conversation.id, { videoCallState: { status: 'active', initiatorId: conversation.videoCallState?.initiatorId }});
      setActiveCall({ conversation, currentUser, otherParticipant });
    }
  };

  const handleEndCall = async (conversationId: string, duration: number) => {
    setActiveCall(null);
    await userData.updateConversation(conversationId, { videoCallState: { status: 'ended', duration }});
  };

   const handleShareComic = (otherUserId: number, imageBase64: string) => {
    if (!currentUser) return;
    userData.getOrCreateConversation(otherUserId).then(conversationId => {
      userData.sendMessage(conversationId, {
          senderId: currentUser.id,
          imageUrl: `data:image/jpeg;base64,${imageBase64}`,
          text: `${currentUser.name.split(' ')[0]} shared a comic!`,
          status: 'sent',
      });
      setActiveConversationId(conversationId);
      setView('chats');
    });
  };

    const handleRedeemSwipes = async () => {
        const success = await userData.redeemSwipes(3, 100, addSwipes);
        if (success) {
            alert("3 extra swipes have been added! Continue discovering.");
        } else {
            alert("Not enough points!");
        }
    };

    const handleActivateBoost = async (cost: number) => {
        const success = await userData.activateProfileBoost(cost);
        if (success) {
            alert("Profile Boost activated for 60 minutes!");
        } else {
            alert("Not enough points!");
        }
    };

    const handleBuyPoints = async (amount: number, cost: number): Promise<boolean> => {
        const success = await userData.buyPoints(amount, cost);
        if (success) {
            alert(`${amount} points have been added to your balance!`);
        } else {
            alert("Not enough points to make this purchase!");
        }
        return success;
    };


  const profilesToDisplayInExplore = aiFilters ? filteredProfiles : userData.profiles;
  
  if (!currentUser) {
    return <div>Authenticating...</div>
  }
  
  return (
    <div className="min-h-screen bg-brand-gray font-sans text-gray-800">
       {showOnboarding && (
         <OnboardingModal
            user={currentUser}
            onComplete={handleOnboardingComplete}
            onSkip={handleSkipOnboarding}
         />
       )}
       {activeCall && (
        <VideoCallView 
            currentUser={activeCall.currentUser}
            otherParticipant={activeCall.otherParticipant}
            onEndCall={(duration) => handleEndCall(activeCall.conversation.id, duration)}
            onAddMemory={(memoryData) => userData.addSharedMemory(activeCall.conversation.id, memoryData)}
        />
      )}
       <Sidebar
          view={view}
          onViewChange={handleViewChange}
          chatNotificationCount={userData.conversations.filter(c => c.messages.some(m => m.status !== 'read' && m.senderId !== currentUser.id)).length}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
      />
      <div className="lg:pl-64 flex flex-col h-screen">
          <Header 
            user={currentUser}
            onLogout={logout}
            onViewMyProfile={handleViewMyProfile}
            onToggleSidebar={() => setIsSidebarOpen(true)}
          />
          <main className="flex-grow flex flex-col overflow-y-auto custom-scrollbar scroll-fade">
            {view === 'home' && <HomeView 
                currentUser={currentUser}
                briefing={initialAppData?.briefing ?? null}
                isBriefingLoading={isAppLoading}
                dailyPicks={userData.profiles.filter(p => initialAppData?.dailyPickIds.includes(p.id))}
                isFetchingPicks={isAppLoading}
                conversations={userData.conversations}
                allProfiles={allProfilesForViews}
                onViewChange={handleViewChange}
                onSelectConversation={handleSelectConversation}
                onOpenNudgeModal={() => setIsNudgeModalOpen(true)}
                setMatchesView={setMatchesView}
                onViewMyProfile={handleViewMyProfile}
                personalizedGreeting={initialAppData?.greeting ?? ''}
                weeklyGoal={initialAppData?.weeklyGoal ?? null}
                onCompleteGoal={() => {
                    if (initialAppData) setInitialAppData(d => d ? ({ ...d, weeklyGoal: {...d.weeklyGoal, isComplete: true} }) : null);
                }}
                onSetInitialCoachModal={setInitialCoachModal}
                onSetInitialGame={setInitialGame}
            />}
            {view === 'matches' && (
              userData.selectedProfile ? (
                <ProfileDetail
                  profile={userData.selectedProfile}
                  currentUser={currentUser}
                  onBack={() => userData.selectProfile(null)}
                  onUpdateProfile={userData.updateProfile}
                  onUpdatePhoto={userData.updatePhoto}
                  onAddPhoto={userData.addPhoto}
                  isLiked={userData.likedProfiles.has(userData.selectedProfile.id)}
                  onLikeToggle={userData.toggleLike}
                  onStartChat={handleStartChat}
                  conversations={userData.conversations}
                  allProfiles={allProfilesForViews}
                  onShareComic={handleShareComic}
                  loadingAction={userData.loadingAction}
                />
              ) : (
                <div className="container mx-auto px-4 py-8 flex-grow flex flex-col">
                    <div className="flex justify-center p-1.5 bg-slate-200/80 rounded-full mb-8 w-max mx-auto">
                        <SegmentedControlButton isActive={matchesView === 'discover'} onClick={() => setMatchesView('discover')}>
                            Discover
                        </SegmentedControlButton>
                        <SegmentedControlButton isActive={matchesView === 'explore'} onClick={() => setMatchesView('explore')}>
                            Explore
                        </SegmentedControlButton>
                    </div>
                    {matchesView === 'discover' ? (
                      <DiscoveryView
                        users={profilesForDiscovery}
                        onSwipe={handleSwipe}
                        onRewind={handleRewind}
                        canRewind={!!lastSwiped && !isRewinding}
                        isRewinding={isRewinding}
                        onViewProfile={userData.selectProfile}
                        compatibilityScores={compatibilityScores}
                        onViewChange={handleViewChange}
                        hasSwipes={hasSwipes}
                        timeUntilReset={timeUntilReset}
                        currentUserPoints={currentUser.points}
                      />
                    ) : (
                      <div className="flex-grow flex flex-col">
                          <AISearchBar 
                              onSearch={handleSearch} 
                              onClear={handleClearSearch}
                              activeFilters={aiFilters}
                              isSearching={isSearching}
                          />
                          <AIBlindDateSection onStart={handleStartBlindDate} isLoading={isFindingBlindDate} />
                          {isSearching ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                  {Array.from({ length: 6 }).map((_, i) => <ProfileCardSkeleton key={i} />)}
                              </div>
                          ) : profilesToDisplayInExplore && profilesToDisplayInExplore.length > 0 ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                  {profilesToDisplayInExplore.map(profile => (
                                      <ProfileCard
                                          key={profile.id}
                                          profile={profile}
                                          onViewProfile={() => userData.selectProfile(profile.id)}
                                          isLiked={userData.likedProfiles.has(profile.id)}
                                          onLikeToggle={() => userData.toggleLike(profile.id)}
                                          onExplainMatch={handleExplainMatch}
                                          loadingAction={userData.loadingAction}
                                      />
                                  ))}
                              </div>
                          ) : (
                              <div className="text-center py-16">
                                  <h3 className="text-2xl font-bold font-serif text-gray-800">No Profiles Found</h3>
                                  <p className="text-gray-500 mt-2">
                                      {aiFilters ? "Try adjusting your search filters." : "There are no new profiles to show right now."}
                                  </p>
                              </div>
                          )}
                      </div>
                    )}
                </div>
              )
            )}
            {view === 'chats' && <ChatView 
                conversations={userData.conversations}
                currentUser={currentUser}
                allProfiles={allProfilesForViews}
                activeConversationId={activeConversationId}
                onSelectConversation={handleSelectConversation}
                onSendMessage={userData.sendMessage}
                onUpdateConversation={userData.updateConversation}
                onStartCall={handleStartCall}
                onMarkConversationAsRead={userData.markConversationAsRead}
            />}
            {view === 'coach' && <AICoachView 
                currentUser={currentUser}
                onOpenNudgeModal={() => setIsNudgeModalOpen(true)}
                likedProfiles={userData.profiles.filter(p => userData.likedProfiles.has(p.id))}
                conversations={userData.conversations}
                allProfiles={allProfilesForViews}
                onShareComic={handleShareComic}
                initialModal={initialCoachModal}
                onModalOpened={() => setInitialCoachModal(null)}
            />}
             {view === 'game' && <GameView 
                currentUser={currentUser}
                allProfiles={allProfilesForViews}
                onUpdateUserPoints={userData.updateUserPoints}
                onRedeemPicks={async () => console.warn("Redeem picks needs backend implementation")}
                isRedeeming={userData.loadingAction === 'redeem-swipes'}
                unlockedAchievements={userData.unlockedAchievements}
                claimedAchievements={userData.claimedAchievements}
                onClaimAchievement={userData.claimAchievement}
                onBuyBadge={userData.buyBadge}
                onEquipBadge={userData.equipBadge}
                onStartChat={handleStartChat}
                initialGame={initialGame}
                onGameSelected={() => setInitialGame(null)}
                loadingAction={userData.loadingAction}
            />}
            {view === 'store' && <PointsStore
                currentUser={currentUser}
                onRedeemPicks={handleRedeemSwipes}
                onActivateBoost={handleActivateBoost}
                onBuyBadge={userData.buyBadge}
                onBuyPriorityCredits={userData.buyPriorityCredits}
                onBuyPoints={handleBuyPoints}
                loadingAction={userData.loadingAction}
            />}
            {view === 'journal' && <AIJournalView 
                entries={userData.journalEntries}
                onAddEntry={userData.addJournalEntry}
                onDeleteEntry={userData.deleteJournalEntry}
                conversations={userData.conversations}
                likedProfiles={userData.profiles.filter(p => userData.likedProfiles.has(p.id))}
            />}
          </main>
      </div>

       {chatStarterProfile && (
        <ChatStarterModal 
          currentUser={currentUser}
          otherProfile={chatStarterProfile}
          onClose={() => setChatStarterProfile(null)}
          onSendMessage={handleSendMessageFromModal}
        />
      )}
      {explainingMatchProfile && (
        <MatchExplanationModal
            currentUser={currentUser}
            otherProfile={explainingMatchProfile}
            onClose={() => setExplainingMatchProfile(null)}
        />
      )}
       {isNudgeModalOpen && (
        <ConnectionNudgeModal
            conversations={userData.conversations}
            allProfiles={allProfilesForViews}
            currentUser={currentUser}
            onClose={() => setIsNudgeModalOpen(false)}
            onNudgeSelect={(nudge) => handleSelectConversation(nudge.conversationId)}
        />
      )}
    </div>
  );
};