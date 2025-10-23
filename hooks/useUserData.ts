import { useState, useCallback, useMemo, useEffect } from 'react';
import { UserProfile, Photo, Conversation, Message, JournalEntry, PurchasableBadgeId, SharedMemory } from '../types';
import { useAuth } from './useAuth';
import { mockApi } from '../services/mockApi';
import { generateChatReply } from '../services/geminiService';

export const useUserData = (currentUser: UserProfile) => {
  const { firebaseUser, user: authUser, setUser: setAuthUser } = useAuth();
  
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [likedProfiles, setLikedProfiles] = useState<Set<number>>(new Set([2])); // Start with one liked profile
  const [superLikedProfiles, setSuperLikedProfiles] = useState<Set<number>>(new Set());
  const [selectedProfileId, setSelectedProfileId] = useState<number | null>(null);
  const [unlockedAchievements, setUnlockedAchievements] = useState<Set<string>>(new Set());
  const [claimedAchievements, setClaimedAchievements] = useState<Set<string>>(new Set());
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!firebaseUser) return;
      try {
        const [profilesData, conversationsData, journalData] = await Promise.all([
          mockApi.getProfiles(),
          mockApi.getConversations(),
          mockApi.getJournalEntries(),
        ]);
        
        const readStatuses = JSON.parse(localStorage.getItem('readStatuses') || '{}');
        const updatedConversations = conversationsData.map(c => {
            const lastReadTimestamp = readStatuses[c.id];
            if (!lastReadTimestamp) return c;
            
            return {
                ...c,
                messages: c.messages.map(m => {
                    if (m.senderId !== currentUser.id && m.status !== 'read' && new Date(m.timestamp) <= new Date(lastReadTimestamp)) {
                        return { ...m, status: 'read' as const };
                    }
                    return m;
                })
            };
        });

        setProfiles(profilesData); 
        setConversations(updatedConversations);
        setJournalEntries(journalData);

      } catch (error) {
        console.error("Error fetching mock data:", error);
      }
    };

    fetchData();
  }, [firebaseUser, currentUser.id]);
  
  // Achievement unlocking logic
  useEffect(() => {
      if(!currentUser) return;
      const newUnlocked = new Set(unlockedAchievements);
      
      if (currentUser.bio.length > 50 && currentUser.story.length > 100) {
          newUnlocked.add('PROFILE_MAKER');
      }
      if (currentUser.photos.length >= 3) {
          newUnlocked.add('PHOTO_FANATIC');
      }
      if (currentUser.prompts && currentUser.prompts.length >= 3 && currentUser.prompts.every(p => p.answer.trim() !== '')) {
          newUnlocked.add('PROMPT_PRO');
      }
      if(conversations.length > 0) {
          newUnlocked.add('ICEBREAKER');
      }
      if(conversations.length >= 5) {
          newUnlocked.add('SOCIAL_BUTTERFLY');
      }

      if (newUnlocked.size > unlockedAchievements.size) {
        setUnlockedAchievements(newUnlocked);
      }
  }, [currentUser, conversations, unlockedAchievements]);

    // Simulate real-time presence for other users
    useEffect(() => {
        const presenceTimer = setInterval(() => {
            setProfiles(currentProfiles => {
                return currentProfiles.map(p => {
                    // ~20% chance to toggle status each interval
                    if (Math.random() < 0.2) {
                        const newStatus = p.presence.status === 'online' ? 'offline' : 'online';
                        return {
                            ...p,
                            presence: {
                                status: newStatus,
                                lastSeen: newStatus === 'offline' ? new Date().toISOString() : p.presence.lastSeen,
                            }
                        };
                    }
                    return p;
                });
            });
        }, 15000); // Update every 15 seconds

        return () => clearInterval(presenceTimer);
    }, []);

  const updateProfile = useCallback(async (profileId: number, updates: Partial<UserProfile>) => {
    if (profileId === currentUser.id) {
        const updatedUser = { ...currentUser, ...updates };
        if (setAuthUser) {
            setAuthUser(updatedUser);
        }
    } else {
        const updatedProfile = await mockApi.updateProfile(profileId, updates);
        setProfiles(current => current.map(p => p.id === profileId ? updatedProfile : p));
    }
  }, [currentUser, setAuthUser]);

  const updateConversation = useCallback((conversationId: string, updates: Partial<Conversation>) => {
    setConversations(prev => prev.map(c => c.id === conversationId ? { ...c, ...updates } : c));
  }, []);
  
  const sendMessage = useCallback(async (conversationId: string, message: Omit<Message, 'timestamp'>) => {
    if (message.isPriority) {
        const currentCredits = authUser?.priorityMessageCredits || 0;
        if (currentCredits > 0) {
            if (setAuthUser) {
                setAuthUser(prev => prev ? ({ ...prev, priorityMessageCredits: prev.priorityMessageCredits! - 1 }) : null);
            }
        } else {
            console.error("Not enough priority credits.");
            alert("You don't have any Priority Message credits! You can buy more in the Store.");
            message.isPriority = false; // Downgrade message
        }
    }

    const sentMessage = await mockApi.sendMessage(conversationId, message);

    let updatedConversationForReply: Conversation | undefined;
    setConversations(current => {
        const newConversations = current.map(c => {
            if (c.id === conversationId) {
                updatedConversationForReply = { ...c, messages: [...c.messages, sentMessage] };
                return updatedConversationForReply;
            }
            return c;
        });
        return newConversations;
    });

    // Simulate 'delivered' status for user's message
    setTimeout(() => {
        setConversations(current => current.map(c => {
            if (c.id === conversationId) {
                return {
                    ...c,
                    messages: c.messages.map(m => 
                        (m.timestamp === sentMessage.timestamp && m.senderId === sentMessage.senderId)
                        ? { ...m, status: 'delivered' }
                        : m
                    )
                };
            }
            return c;
        }));
    }, 500 + Math.random() * 500);

    // Simulate AI reply only if the message was from the current user
    if (message.senderId === currentUser.id && updatedConversationForReply) {
        const otherUserId = updatedConversationForReply.participantIds.find(id => id !== currentUser.id);
        
        if (otherUserId) {
            // Mark user's messages as read right before AI starts typing
            setTimeout(() => {
                setConversations(current => current.map(c => {
                    if (c.id === conversationId) {
                        const updatedMessages = c.messages.map(m => 
                            (m.senderId === currentUser.id && m.status !== 'read') ? { ...m, status: 'read' as const } : m
                        );
                        return { ...c, messages: updatedMessages };
                    }
                    return c;
                }));
            }, 1000); // 1s delay before read receipts appear

            // Start typing after a short delay
            setTimeout(() => {
                updateConversation(conversationId, { typingUserIds: [otherUserId] });

                const typingDuration = 2000 + Math.random() * 4000; // Type for 2-6 seconds
                
                // Stop typing and send reply
                setTimeout(async () => {
                    updateConversation(conversationId, { typingUserIds: [] });
                    
                    try {
                        const replyText = await generateChatReply(updatedConversationForReply!.messages);
                        const firstReply = replyText.split('\n')[0].trim();

                        if (firstReply) {
                            // Send the reply after a short 'thinking' delay
                            setTimeout(async () => {
                                const replyMessage = await mockApi.sendMessage(conversationId, {
                                    senderId: otherUserId,
                                    text: firstReply,
                                    status: 'delivered', // It will be marked 'read' when the user is in the chat
                                });
                                setConversations(current => current.map(c => 
                                    c.id === conversationId ? { ...c, messages: [...c.messages, replyMessage] } : c
                                ));
                            }, 300);
                        }
                    } catch (e) {
                        console.error("Failed to generate AI reply:", e);
                    }
                }, typingDuration);

            }, 1200); // Wait 1.2s before starting to type
        }
    }
}, [authUser, currentUser.id, setAuthUser, updateConversation]);


  const addJournalEntry = useCallback(async (content: string) => {
    const newEntry = await mockApi.addJournalEntry(content);
    setJournalEntries(prev => [newEntry, ...prev]);
  }, []);

  const deleteJournalEntry = useCallback(async (id: string) => {
    await mockApi.deleteJournalEntry(id);
    setJournalEntries(prev => prev.filter(entry => entry.id !== id));
  }, []);
  
  const getOrCreateConversation = useCallback(async (otherUserId: number): Promise<string> => {
    const conversation = await mockApi.getOrCreateConversation(currentUser.id, otherUserId);
    setConversations(prev => {
        const exists = prev.some(c => c.id === conversation.id);
        return exists ? prev : [...prev, conversation];
    });
    return conversation.id;
  }, [currentUser.id]);

  const selectProfile = (id: number | null) => {
    setSelectedProfileId(id);
  };
  
  const selectedProfile = useMemo(() => {
    if (selectedProfileId === null) return null;
    if (selectedProfileId === currentUser.id) return currentUser;
    return profiles.find(p => p.id === selectedProfileId) || null;
  }, [selectedProfileId, profiles, currentUser]);
  
  const toggleLike = useCallback(async (profileId: number) => {
      setLoadingAction(`like-${profileId}`);
      await new Promise(res => setTimeout(res, 400));
      setLikedProfiles(prev => {
          const newSet = new Set(prev);
          if (newSet.has(profileId)) {
              newSet.delete(profileId);
          } else {
              newSet.add(profileId);
          }
          return newSet;
      });
      setLoadingAction(null);
  }, []);

  const updateUserPoints = useCallback((userId: number, pointsDelta: number) => {
    if(userId === currentUser.id && setAuthUser) {
        setAuthUser(prev => prev ? ({ ...prev, points: prev.points + pointsDelta }) : null);
    }
  }, [currentUser.id, setAuthUser]);

  const toggleSuperLike = useCallback(async (profileId: number): Promise<boolean> => {
    if (authUser && authUser.points >= 50) {
        setLoadingAction(`superlike-${profileId}`);
        await new Promise(res => setTimeout(res, 400));
        updateUserPoints(currentUser.id, -50);
        setSuperLikedProfiles(prev => {
            const newSet = new Set(prev);
            newSet.add(profileId);
            return newSet;
        });
        // Also regular like them
        if (!likedProfiles.has(profileId)) {
            setLikedProfiles(prev => new Set(prev).add(profileId));
        }
        setLoadingAction(null);
        return true;
    }
    alert("Not enough points for a Super Like! Earn more in the Game Zone or visit the Store.");
    return false;
  }, [authUser, currentUser.id, updateUserPoints, likedProfiles]);

  const claimAchievement = useCallback(async (achievementId: string, points: number) => {
    setLoadingAction(`claim-${achievementId}`);
    await new Promise(res => setTimeout(res, 600));
    setClaimedAchievements(prev => new Set(prev).add(achievementId));
    updateUserPoints(currentUser.id, points);
    setLoadingAction(null);
  }, [currentUser.id, updateUserPoints]);

  const buyBadge = useCallback(async (badgeId: PurchasableBadgeId, cost: number) => {
      if (authUser && authUser.points >= cost && setAuthUser) {
          setLoadingAction(`buy-badge-${badgeId}`);
          await new Promise(res => setTimeout(res, 800));
          setAuthUser(prev => {
              if (!prev) return null;
              return {
                  ...prev,
                  points: prev.points - cost,
                  ownedBadges: [...(prev.ownedBadges || []), badgeId],
              }
          });
          setLoadingAction(null);
      }
  }, [authUser, setAuthUser]);

  const buyPriorityCredits = useCallback(async (amount: number, cost: number) => {
    if (authUser && authUser.points >= cost && setAuthUser) {
        setLoadingAction(`buy-credits-${amount}`);
        await new Promise(res => setTimeout(res, 800));
        setAuthUser(prev => {
            if (!prev) return null;
            return {
                ...prev,
                points: prev.points - cost,
                priorityMessageCredits: (prev.priorityMessageCredits || 0) + amount,
            }
        });
        setLoadingAction(null);
        return true;
    }
    return false;
  }, [authUser, setAuthUser]);
  
  const redeemSwipes = useCallback(async (amount: number, cost: number, addSwipesFn: (amount: number) => void) => {
    if (authUser && authUser.points >= cost && setAuthUser) {
        setLoadingAction(`redeem-swipes`);
        await new Promise(res => setTimeout(res, 800));
        setAuthUser(prev => {
            if (!prev) return null;
            return {
                ...prev,
                points: prev.points - cost,
            }
        });
        addSwipesFn(amount);
        setLoadingAction(null);
        return true;
    }
    return false;
}, [authUser, setAuthUser]);

const activateProfileBoost = useCallback(async (cost: number) => {
    if (authUser && authUser.points >= cost && setAuthUser) {
        setLoadingAction(`activate-boost`);
        await new Promise(res => setTimeout(res, 800));
        setAuthUser(prev => {
            if (!prev) return null;
            return {
                ...prev,
                points: prev.points - cost,
            }
        });
        setLoadingAction(null);
        return true;
    }
    return false;
}, [authUser, setAuthUser]);

const buyPoints = useCallback(async (amount: number, cost: number) => {
    if (authUser && authUser.points >= cost && setAuthUser) {
        setLoadingAction(`buy-points-${amount}`);
        await new Promise(res => setTimeout(res, 800));
        setAuthUser(prev => {
            if (!prev) return null;
            return {
                ...prev,
                points: prev.points - cost + amount,
            }
        });
        setLoadingAction(null);
        return true;
    }
    return false;
}, [authUser, setAuthUser]);

const rewindSwipe = useCallback(async () => {
    // This action is now free. Point deduction has been removed.
    if (authUser) {
        return true;
    }
    return false;
}, [authUser]);

  const equipBadge = useCallback((badgeId: PurchasableBadgeId) => {
      if (authUser && setAuthUser) {
          setAuthUser(prev => prev ? ({
              ...prev,
              equippedBadge: prev.equippedBadge === badgeId ? undefined : badgeId,
          }) : null);
      }
  }, [authUser, setAuthUser]);

  const addSharedMemory = useCallback(async (conversationId: string, memoryData: Omit<SharedMemory, 'id'>) => {
    const newMemory = await mockApi.addSharedMemory(conversationId, memoryData);
    setConversations(prev => prev.map(c => {
        if (c.id === conversationId) {
            return { ...c, memories: [...(c.memories || []), newMemory] };
        }
        return c;
    }));
  }, []);

  const markConversationAsRead = useCallback((conversationId: string) => {
    setConversations(prev => {
        const conversationToUpdate = prev.find(c => c.id === conversationId);
        if (!conversationToUpdate) return prev;

        const hasUnread = conversationToUpdate.messages.some(m => m.senderId !== currentUser.id && m.status !== 'read');
        if (!hasUnread) return prev;

        let lastReadTimestamp: string | null = null;
        const updatedMessages = conversationToUpdate.messages.map(m => {
            if (m.senderId !== currentUser.id && m.status !== 'read') {
                lastReadTimestamp = m.timestamp; // This will end up being the last one
                return { ...m, status: 'read' as const };
            }
            return m;
        });

        if (lastReadTimestamp) {
            try {
                const readStatuses = JSON.parse(localStorage.getItem('readStatuses') || '{}');
                if (!readStatuses[conversationId] || new Date(lastReadTimestamp) > new Date(readStatuses[conversationId])) {
                    readStatuses[conversationId] = lastReadTimestamp;
                    localStorage.setItem('readStatuses', JSON.stringify(readStatuses));
                }
            } catch (error) {
                console.error("Failed to update read statuses in localStorage", error);
            }
        }
        
        return prev.map(c => c.id === conversationId ? {...c, messages: updatedMessages} : c);
    });
  }, [currentUser.id]);
  
  const startBlindDateConversation = useCallback(async (otherUserId: number, introMessage: string) => { 
        const conversationId = await getOrCreateConversation(otherUserId);
        const updates: Partial<Conversation> = {
            isBlindDate: true,
            blindDateState: 'active',
        };
        updateConversation(conversationId, updates);
        await sendMessage(conversationId, { senderId: 0, text: introMessage, status: 'read' });
        return conversationId;
  }, [getOrCreateConversation, updateConversation, sendMessage]);

  const updatePhoto = useCallback(async (profileId: number, photoId: number, updates: { caption: string }) => {
      if (profileId === currentUser.id && setAuthUser) {
          setAuthUser(prev => {
              if (!prev) return null;
              return {
                  ...prev,
                  photos: prev.photos.map(p => p.id === photoId ? { ...p, ...updates } : p)
              };
          });
      }
  }, [currentUser.id, setAuthUser]);

  const addPhoto = useCallback(async (profileId: number, photo: { url: string; caption: string; }) => {
      if (profileId === currentUser.id && setAuthUser) {
          setAuthUser(prev => {
              if (!prev) return null;
              const newPhoto = { ...photo, id: Date.now() };
              return {
                  ...prev,
                  photos: [...prev.photos, newPhoto]
              };
          });
      }
  }, [currentUser.id, setAuthUser]);

  return {
    profiles,
    selectedProfile,
    selectProfile,
    updateProfile,
    updatePhoto,
    addPhoto,
    likedProfiles,
    toggleLike,
    superLikedProfiles,
    toggleSuperLike,
    conversations,
    sendMessage,
    getOrCreateConversation,
    updateConversation,
    markConversationAsRead,
    blindDateHistory: new Set<string>(),
    startBlindDateConversation,
    updateUserPoints,
    unlockedAchievements,
    claimedAchievements,
    claimAchievement,
    journalEntries,
    addJournalEntry,
    deleteJournalEntry,
    buyBadge,
    equipBadge,
    addSharedMemory,
    buyPriorityCredits,
    redeemSwipes,
    activateProfileBoost,
    buyPoints,
    rewindSwipe,
    loadingAction,
  };
};