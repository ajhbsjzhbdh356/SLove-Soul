import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Conversation, UserProfile, Message, LiveCoachingTip, ProactiveDateSuggestion, BlindDateRevealReport, VibeCheck, TwoTruthsGame, ConnectionCrest, ConversationVibe as ConversationVibeType } from '../types';
import { Button } from './Button';
import { ArrowLeftIcon, PaperAirplaneIcon, SparklesIcon, ChatBubbleLeftRightIcon, PencilIcon, CloseIcon, LightBulbIcon, MicrophoneIcon, StopIcon, TrashIcon, BrainCircuitIcon, ExclamationTriangleIcon, CalendarDaysIcon, QuestionMarkCircleIcon, PuzzlePieceIcon, TrophyIcon, PaintBrushIcon, VideoCameraIcon, EllipsisVerticalIcon, PlusIcon, ReplyIcon, FaceSmileIcon, PlayCircleIcon, PauseCircleIcon, CheckIcon, CheckDoubleIcon } from './IconComponents';
import { generateChatReply, rewriteMessage, generateReplyFromAudio, analyzeMessageForSafety, getLiveChatCoachingTip, getProactiveDateSuggestion, generateBlindDateRevealReport, getTwoTruthsAICommentary, generateConnectionCrest, analyzeConversationVibe } from '../services/geminiService';
import { DateIdeaModal } from './DateIdeaModal';
import { ChatAnalysisModal } from './ChatAnalysisModal';
import { ToggleSwitch } from './ToggleSwitch';
import VoiceVisualizer from './VoiceVisualizer';
import { BlindDateRevealCard } from './BlindDateRevealCard';
import { VibeCheckCard } from './VibeCheckCard';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { useVibeCheck } from '../hooks/useVibeCheck';
import { StartTwoTruthsModal } from './StartTwoTruthsModal';
import { TwoTruthsAndALieCard } from './TwoTruthsAndALieCard';
import { ConnectionCrestComponent } from './ConnectionCrest';
import { SharedMemoriesModal } from './SharedMemoriesModal';
import { ConversationVibe } from './ConversationVibe';
import { CoupleCanvasView } from './CoupleCanvasView';
import { VideoCallReportCard } from './VideoCallReportCard';

interface ChatViewProps {
    conversations: Conversation[];
    currentUser: UserProfile;
    allProfiles: UserProfile[];
    activeConversationId: string | null;
    onSelectConversation: (id: string | null) => void;
    onSendMessage: (conversationId: string, message: Omit<Message, 'timestamp'>) => void;
    onUpdateConversation: (conversationId: string, updates: Partial<Conversation>) => void;
    onStartCall: (conversation: Conversation) => void;
    onMarkConversationAsRead: (id: string) => void;
}

const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const ConversationListItem: React.FC<{
    conversation: Conversation;
    otherParticipant: UserProfile;
    isActive: boolean;
    hasUnread: boolean;
    hasUnreadPriority: boolean;
    onClick: () => void;
}> = ({ conversation, otherParticipant, isActive, hasUnread, hasUnreadPriority, onClick }) => {
    const lastMessage = conversation.messages[conversation.messages.length - 1];
    const itemClasses = `w-full flex items-center p-3 space-x-3 rounded-lg cursor-pointer transition-colors duration-200 ${isActive ? 'bg-rose-gold/10' : 'hover:bg-slate-100'}`;
    
    const isBlindDateActive = conversation.isBlindDate && conversation.blindDateState === 'active';
    const displayName = isBlindDateActive ? "Mystery Match" : otherParticipant.name;
    const displayPicture = isBlindDateActive ? 'https://i.imgur.com/8soO3a2.png' : otherParticipant.profilePicture;

    let lastMessageText = lastMessage?.text || '...';
    if (lastMessage?.audioUrl) lastMessageText = '🎤 Audio Message';
    if (lastMessage?.imageUrl) lastMessageText = '🎨 Shared a comic!';


    return (
        <div onClick={onClick} className={itemClasses} role="button" aria-pressed={isActive}>
            <div className="relative flex-shrink-0">
                <img src={displayPicture} alt={displayName} className={`w-12 h-12 rounded-full object-cover ${isBlindDateActive ? 'filter blur-sm' : ''}`} />
                {!isBlindDateActive && (
                     <span className={`absolute bottom-0 right-0 block h-3.5 w-3.5 rounded-full ring-2 ring-white ${otherParticipant.presence.status === 'online' ? 'bg-green-500' : 'bg-slate-400'}`}></span>
                )}
            </div>
            <div className="flex-1 overflow-hidden">
                <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-deep-teal truncate">{displayName}</h3>
                    <div className="flex items-center gap-2">
                        {hasUnreadPriority && <SparklesIcon className="w-5 h-5 text-brand-primary" title="Priority Message" />}
                        {hasUnread && <div className="w-2.5 h-2.5 bg-rose-gold rounded-full flex-shrink-0"></div>}
                        {lastMessage && <p className="text-xs text-slate-400">{formatTime(lastMessage.timestamp)}</p>}
                    </div>
                </div>
                {lastMessage && <p className="text-sm text-slate-500 truncate">{lastMessageText}</p>}
            </div>
        </div>
    );
}

const CustomAudioPlayer: React.FC<{ audioUrl: string, isCurrentUser: boolean }> = ({ audioUrl, isCurrentUser }) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const progressBarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        
        const setAudioData = () => {
            setDuration(audio.duration);
            setCurrentTime(audio.currentTime);
        };
        const setAudioTime = () => setCurrentTime(audio.currentTime);

        audio.addEventListener('loadeddata', setAudioData);
        audio.addEventListener('timeupdate', setAudioTime);
        audio.addEventListener('ended', () => setIsPlaying(false));

        return () => {
            audio.removeEventListener('loadeddata', setAudioData);
            audio.removeEventListener('timeupdate', setAudioTime);
            audio.removeEventListener('ended', () => setIsPlaying(false));
        };
    }, []);

    const togglePlayPause = () => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };
    
    const formatTime = (time: number) => {
        if (isNaN(time) || time === Infinity) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!progressBarRef.current || !audioRef.current || !duration) return;
        const rect = progressBarRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const percentage = clickX / rect.width;
        audioRef.current.currentTime = duration * percentage;
    };
    
    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
    
    const playPauseIcon = isPlaying ? (
        <PauseCircleIcon className="w-8 h-8"/>
    ) : (
        <PlayCircleIcon className="w-8 h-8"/>
    );

    const textColor = isCurrentUser ? 'text-white/80' : 'text-slate-500';
    const progressBg = isCurrentUser ? 'bg-white/30' : 'bg-slate-300';
    const progressFill = isCurrentUser ? 'bg-white' : 'bg-rose-gold';

    return (
        <div className="flex items-center gap-2 w-64">
            <audio ref={audioRef} src={audioUrl} preload="metadata"></audio>
            <button onClick={togglePlayPause} className={isCurrentUser ? 'text-white' : 'text-rose-gold'}>
                {playPauseIcon}
            </button>
            <div className="flex-1 flex flex-col justify-center">
                <div ref={progressBarRef} onClick={handleProgressClick} className={`h-1.5 w-full rounded-full cursor-pointer ${progressBg}`}>
                    <div className={`h-full rounded-full ${progressFill}`} style={{ width: `${progress}%` }}></div>
                </div>
                <div className={`text-xs mt-1 ${textColor}`}>
                    {formatTime(currentTime)} / {formatTime(duration)}
                </div>
            </div>
        </div>
    );
};

const MessageStatusTicks: React.FC<{ status: 'sent' | 'delivered' | 'read' }> = ({ status }) => {
    if (status === 'sent') return <CheckIcon className="w-5 h-5 text-white/70" />;
    if (status === 'delivered') return <CheckDoubleIcon className="w-5 h-5 text-white/70" />;
    if (status === 'read') return <CheckDoubleIcon className="w-5 h-5 text-brand-primary-dark" />;
    return null;
};


const ChatMessage: React.FC<{ 
    message: Message; 
    isCurrentUser: boolean; 
    isSafeMode: boolean; 
    onSendIcebreaker: (text: string) => void;
    onReply: (message: Message) => void;
    onToggleReaction: (message: Message, emoji: string) => void;
    currentUser: UserProfile;
    otherParticipant: UserProfile;
    groupPosition: 'single' | 'start' | 'middle' | 'end';
}> = ({ message, isCurrentUser, isSafeMode, onSendIcebreaker, onReply, onToggleReaction, currentUser, otherParticipant, groupPosition }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [showActions, setShowActions] = useState(false);
    const actionsRef = useRef<HTMLDivElement>(null);
    
    const shouldHide = isSafeMode && message.isFlagged && !isVisible && !isCurrentUser;
    const EMOJI_REACTIONS = ['❤️', '😂', '👍', '😢', '🎉'];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
                setShowActions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    if (message.senderId === 0) { // AI-sent message styling
      if (message.revealReport) {
        return <BlindDateRevealCard report={message.revealReport} onSendIcebreaker={onSendIcebreaker} />
      }
      return (
        <div className="text-center my-4">
            <div className="inline-block p-3 bg-cream border border-dusty-rose/50 text-deep-teal rounded-lg text-sm max-w-md mx-auto shadow-sm">
                <p>🤖 <span className="font-bold">From SoulMate AI:</span> {message.text}</p>
            </div>
        </div>
      )
    }

    const bubbleRadii = {
        currentUser: { // Right side, tail bottom-right
            single: 'rounded-l-2xl rounded-t-2xl',
            start: 'rounded-l-2xl rounded-t-2xl rounded-br-lg',
            middle: 'rounded-l-2xl rounded-y-lg',
            end: 'rounded-l-2xl rounded-b-2xl rounded-tr-lg',
        },
        otherUser: { // Left side, tail bottom-left
            single: 'rounded-r-2xl rounded-t-2xl',
            start: 'rounded-r-2xl rounded-t-2xl rounded-bl-lg',
            middle: 'rounded-r-2xl rounded-y-lg',
            end: 'rounded-r-2xl rounded-b-2xl rounded-tl-lg',
        }
    };

    const baseBubbleClasses = isCurrentUser 
        ? 'bg-gradient-to-br from-brand-primary to-brand-secondary text-white' 
        : 'bg-slate-200 text-slate-800';
    
    const priorityBubbleClasses = 'bg-gradient-to-br from-brand-secondary to-brand-primary text-white shadow-lg';
    
    const finalBubbleClasses = `${message.isPriority && !isCurrentUser ? priorityBubbleClasses : baseBubbleClasses} ${isCurrentUser ? bubbleRadii.currentUser[groupPosition] : bubbleRadii.otherUser[groupPosition]}`;

    const reactions = message.reactions || {};
    const hasReactions = Object.keys(reactions).length > 0;

    const containerClasses = `group flex items-end gap-2 max-w-lg lg:max-w-xl relative ${isCurrentUser ? 'self-end flex-row-reverse' : 'self-start'} ${hasReactions ? 'pb-4' : ''} ${groupPosition === 'end' || groupPosition === 'single' ? 'mb-4' : 'mb-0.5'}`;
    const replySenderName = message.replyTo?.senderId === currentUser.id ? "You" : otherParticipant.name.split(' ')[0];

    return (
        <div className={containerClasses}>
             {(groupPosition === 'end' || groupPosition === 'single') && !isCurrentUser && (
                <img src={otherParticipant.profilePicture} alt={otherParticipant.name} className="w-8 h-8 rounded-full object-cover"/>
            )}
             {(groupPosition !== 'end' && groupPosition !== 'single') && !isCurrentUser && <div className="w-8"></div>}

            <div className={`relative flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1`}>
                <button onClick={() => setShowActions(prev => !prev)} className="p-1.5 rounded-full bg-white/50 hover:bg-white text-slate-500 shadow-sm" aria-label="React to message">
                    <FaceSmileIcon className="w-5 h-5"/>
                </button>
                <button onClick={() => onReply(message)} className="p-1.5 rounded-full bg-white/50 hover:bg-white text-slate-500 shadow-sm" aria-label="Reply to message">
                    <ReplyIcon className="w-5 h-5"/>
                </button>
                {showActions && (
                    <div ref={actionsRef} className={`absolute bottom-full mb-1 flex gap-1 bg-white p-1 rounded-full shadow-lg z-10 animate-in fade-in zoom-in-95 duration-200 ${isCurrentUser ? 'right-0' : 'left-0'}`}>
                        {EMOJI_REACTIONS.map(emoji => (
                            <button key={emoji} onClick={() => { onToggleReaction(message, emoji); setShowActions(false); }} className="p-1 hover:bg-slate-200 rounded-full text-xl transform hover:scale-125 transition-transform">
                                {emoji}
                            </button>
                        ))}
                    </div>
                )}
            </div>
            <div className={`relative p-3 shadow-md ${finalBubbleClasses} ${message.imageUrl && !message.text ? '!p-1' : ''}`}>
                 {message.isPriority && !isCurrentUser && (
                    <div className="absolute -top-3 -left-2 flex items-center gap-1 bg-white px-2 py-0.5 rounded-full text-xs font-bold text-brand-primary-dark shadow-md border border-brand-primary z-10">
                        <SparklesIcon className="w-3 h-3"/>
                        Priority
                    </div>
                )}
                 {message.replyTo && (
                    <div className={`border-l-4 pl-2 mb-2 text-sm ${isCurrentUser ? 'border-white/50 opacity-80' : 'border-rose-gold opacity-90'}`}>
                        <p className="font-bold">{replySenderName}</p>
                        <p className="truncate">{message.replyTo.text}</p>
                    </div>
                )}
                {message.imageUrl && (
                    <img src={message.imageUrl} alt="Shared content" className={`rounded-lg max-w-xs md:max-w-sm ${message.text ? 'mb-2' : ''}`} />
                )}
                {message.audioUrl && (
                    <CustomAudioPlayer audioUrl={message.audioUrl} isCurrentUser={isCurrentUser} />
                )}
                {message.text && (
                    <p className={`whitespace-pre-wrap ${message.audioUrl ? 'italic text-sm opacity-90 pt-1' : ''}`}>
                        {message.audioUrl ? `"${message.text}"` : message.text}
                    </p>
                )}
                <div className={`text-xs mt-1 flex items-center gap-1 ${isCurrentUser ? 'text-white/70 justify-end' : 'text-slate-500'}`}>
                    {(groupPosition === 'single' || groupPosition === 'end') && (
                        <>
                            {formatTime(message.timestamp)}
                            {isCurrentUser && <MessageStatusTicks status={message.status} />}
                        </>
                    )}
                </div>
                 {hasReactions && (
                    <div className={`absolute -bottom-4 flex gap-1 ${isCurrentUser ? 'right-2' : 'left-2'}`}>
                        {Object.entries(reactions).map(([emoji, userIdsValue]) => {
                            const userIds = userIdsValue as number[];
                            return (
                                userIds.length > 0 && (
                                    <button key={emoji} onClick={() => onToggleReaction(message, emoji)} className={`px-2 py-0.5 bg-white border rounded-full text-xs shadow-sm flex items-center gap-1 transition-colors ${userIds.includes(currentUser.id) ? 'border-rose-gold bg-rose-gold/10' : 'border-slate-300 hover:border-rose-gold/50'}`}>
                                        <span>{emoji}</span>
                                        <span className="font-semibold text-slate-600">{userIds.length}</span>
                                    </button>
                                )
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

type ChatInputActionState =
  | { name: 'idle' }
  | { name: 'loadingSuggestions' }
  | { name: 'rewriting' }
  | { name: 'generatingFromAudio' };

type PopoverState =
  | { name: 'closed' }
  | { name: 'plusMenu' }
  | { name: 'ghostwriter' }
  | { name: 'liveCoachTip' }
  | { name: 'headerMenu' };

const DateSeparator: React.FC<{ date: Date }> = ({ date }) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    let label = date.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    if (date.toDateString() === today.toDateString()) {
        label = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
        label = 'Yesterday';
    }

    return (
        <div className="text-center my-4">
            <span className="bg-slate-200 text-slate-600 text-xs font-semibold px-3 py-1 rounded-full">{label}</span>
        </div>
    );
};

const TypingIndicator: React.FC<{ otherParticipant: UserProfile }> = ({ otherParticipant }) => (
    <div className="flex items-end gap-2 self-start animate-in fade-in duration-300 mb-4">
        <img src={otherParticipant.profilePicture} alt={otherParticipant.name} className="w-8 h-8 rounded-full object-cover"/>
        <div className="p-3 rounded-r-2xl rounded-t-2xl bg-slate-200">
             <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
             </div>
        </div>
    </div>
);

const formatLastSeen = (timestamp?: string): string => {
    if (!timestamp) return 'a long time ago';
    const now = new Date();
    const lastSeenDate = new Date(timestamp);
    const diffSeconds = Math.floor((now.getTime() - lastSeenDate.getTime()) / 1000);

    if (diffSeconds < 60) return 'just now';
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return `yesterday`;
    return `${diffDays} days ago`;
};


const ChatWindow: React.FC<{
    conversation: Conversation;
    currentUser: UserProfile;
    otherParticipant: UserProfile;
    onSendMessage: (message: Omit<Message, 'timestamp'>) => void;
    onUpdateConversation: (updates: Partial<Conversation>) => void;
    onBack: () => void;
    onStartCall: (conversation: Conversation) => void;
    onMarkConversationAsRead: () => void;
}> = ({ conversation, currentUser, otherParticipant, onSendMessage, onUpdateConversation, onBack, onStartCall, onMarkConversationAsRead }) => {
    const [newMessage, setNewMessage] = useState('');
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isDateIdeaModalOpen, setIsDateIdeaModalOpen] = useState(false);
    const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
    const [isMemoriesModalOpen, setIsMemoriesModalOpen] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    
    const [inputActionState, setInputActionState] = useState<ChatInputActionState>({ name: 'idle' });

    const [dateSuggestion, setDateSuggestion] = useState<ProactiveDateSuggestion | null>(null);
    const [isSuggestionDismissed, setIsSuggestionDismissed] = useState(false);
    const [isCheckingSuggestion, setIsCheckingSuggestion] = useState(false);

    const [coachingTip, setCoachingTip] = useState<LiveCoachingTip | null>(null);
    const [isFetchingTip, setIsFetchingTip] = useState(false);
    const [hasNewTip, setHasNewTip] = useState(false);
    const [lastTipMessageCount, setLastTipMessageCount] = useState(0);

    const [rewriteTone, setRewriteTone] = useState('');
    
    const [activePopover, setActivePopover] = useState<PopoverState>({ name: 'closed' });
    
    const {
        isRecording,
        mediaStream,
        recordedAudioUrl,
        recordedAudioBlob,
        startRecording,
        stopRecording,
        deleteRecording: handleDeleteRecording,
    } = useAudioRecorder();

    const [isRevealing, setIsRevealing] = useState(false);
    const [isGeneratingCrest, setIsGeneratingCrest] = useState(false);

    const [isTwoTruthsModalOpen, setIsTwoTruthsModalOpen] = useState(false);

    const [vibe, setVibe] = useState<ConversationVibeType | null>(null);
    const [isFetchingVibe, setIsFetchingVibe] = useState(false);
    const vibeFetchTimer = useRef<number | null>(null);

    const [activeTab, setActiveTab] = useState<'chat' | 'canvas'>('chat');
    const UNLOCK_THRESHOLD = 20;
    
    const [replyingTo, setReplyingTo] = useState<Message | null>(null);

    const plusMenuRef = useRef<HTMLDivElement>(null);
    const plusButtonRef = useRef<HTMLButtonElement>(null);
    const tipPopoverRef = useRef<HTMLDivElement>(null);
    const tipButtonRef = useRef<HTMLButtonElement>(null);
    const ghostwriterRef = useRef<HTMLDivElement>(null);
    const headerMenuRef = useRef<HTMLDivElement>(null);
    const headerButtonRef = useRef<HTMLButtonElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const isBlindDateActive = conversation.isBlindDate && conversation.blindDateState === 'active';

    useEffect(() => {
        onMarkConversationAsRead();
    }, [conversation.messages, onMarkConversationAsRead]);
    
    const handleSendSystemMessage = (messageContent: { text: string; revealReport?: BlindDateRevealReport; }) => {
        const message: Omit<Message, 'timestamp'> = {
            ...messageContent,
            senderId: 0,
            status: 'read',
        };
        onSendMessage(message);
    };

    const {
        isVibeCheckLoading,
        isVibeCheckAnalyzing,
        initiateVibeCheck,
        submitVibeCheckAnswer,
    } = useVibeCheck({
        conversation,
        currentUser,
        onUpdateConversation,
        onSendSystemMessage: (msg) => handleSendSystemMessage({ text: msg.text }),
    });

    // This effect will automatically fetch quick reply suggestions.
    useEffect(() => {
        const lastMessage = conversation.messages[conversation.messages.length - 1];
        
        // Only fetch if the last message is from the other person.
        if (lastMessage && lastMessage.senderId === otherParticipant.id) {
            // Instantly clear old suggestions while new ones are being fetched.
            setSuggestions([]); 

            const fetchSuggestions = async () => {
                try {
                    const result = await generateChatReply(conversation.messages);
                    const newSuggestions = result.split('\n').filter(s => s.trim() && s.length < 80);
                    setSuggestions(newSuggestions.slice(0, 3)); // show max 3
                } catch (error) {
                    console.error("Failed to generate quick replies:", error);
                    setSuggestions([]);
                }
            };

            // Fetch after a short delay
            const timer = setTimeout(fetchSuggestions, 1200);
            return () => clearTimeout(timer);
        }
    }, [conversation.messages, otherParticipant.id]);

    const handleSendUserMessage = async (messageContent: { text?: string; audioUrl?: string; imageUrl?: string }) => {
        const message: Omit<Message, 'timestamp'> = {
            ...messageContent,
            senderId: currentUser.id,
            status: 'sent',
            replyTo: replyingTo ? { senderId: replyingTo.senderId, text: replyingTo.text } : undefined,
        };
    
        if (conversation.isSafeModeEnabled && message.text) {
            try {
                const safetyReport = await analyzeMessageForSafety(message.text);
                if (!safetyReport.isSafe) {
                    message.isFlagged = true;
                    message.flaggedReason = safetyReport.reason;
                }
            } catch (error) {
                console.error("Safety analysis failed, sending message as safe by default.", error);
            }
        }
    
        onSendMessage(message);
    
        setNewMessage('');
        setSuggestions([]);
        setActivePopover({ name: 'closed' });
        handleDeleteRecording(); 
        setReplyingTo(null);
    };

    const handleToggleReaction = (messageToReact: Message, emoji: string) => {
        const currentReactions = messageToReact.reactions || {};
        const reactors: number[] = currentReactions[emoji] || [];
        const userId = currentUser.id;
    
        let newReactors: number[];
        if (reactors.includes(userId)) {
            newReactors = reactors.filter(id => id !== userId);
        } else {
            newReactors = [...reactors, userId];
        }
    
        const newReactions = { ...currentReactions };
        if (newReactors.length > 0) {
            newReactions[emoji] = newReactors;
        } else {
            delete newReactions[emoji];
        }
    
        const updatedMessages = conversation.messages.map(msg => 
            msg.timestamp === messageToReact.timestamp && msg.senderId === messageToReact.senderId
            ? { ...msg, reactions: newReactions } 
            : msg
        );
        
        onUpdateConversation({ messages: updatedMessages });
    };

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversation.messages, conversation.twoTruthsGame, conversation.connectionCrest, activeTab, conversation.lastVideoCallReport, conversation.typingUserIds]);

    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto'; // Reset height
            const scrollHeight = textarea.scrollHeight;
            const maxHeight = 8 * 16; // Capping at 8rem (approx 5 lines)
            textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
        }
    }, [newMessage]);

    // Couple's Canvas Unlock Effect
    useEffect(() => {
        const userMessagesCount = conversation.messages.filter(m => m.senderId !== 0).length;
        const isUnlocked = conversation.coupleCanvas && conversation.coupleCanvas.unlocked;

        if (userMessagesCount >= UNLOCK_THRESHOLD && !isUnlocked) {
            onSendMessage({
                senderId: 0,
                text: "You've built a great connection! You've unlocked the Couple's Canvas, a shared space to plan your future adventures together. Check it out in the new tab!",
                status: 'read',
            });
            onUpdateConversation({
                coupleCanvas: { 
                    ...(conversation.coupleCanvas || {}),
                    unlocked: true, 
                    dateBucketList: conversation.coupleCanvas?.dateBucketList || [] 
                }
            });
        }
    }, [conversation.messages, conversation.coupleCanvas, onUpdateConversation, onSendMessage]);
    
    // Connection Crest Generation
    useEffect(() => {
        const shouldGenerateCrest = conversation.messages.length > 20 && !conversation.connectionCrest && !isGeneratingCrest && !isBlindDateActive;

        if (shouldGenerateCrest) {
            const generateCrest = async () => {
                setIsGeneratingCrest(true);
                try {
                    const crest = await generateConnectionCrest(currentUser, otherParticipant, conversation);
                    onUpdateConversation({ connectionCrest: crest });
                } catch (error) {
                    console.error("Failed to generate Connection Crest:", error);
                } finally {
                    setIsGeneratingCrest(false);
                }
            };
            generateCrest();
        }
    }, [conversation, currentUser, otherParticipant, isGeneratingCrest, onUpdateConversation, isBlindDateActive]);


    // Live Coach Tip Fetching Effect
    useEffect(() => {
        const messageCount = conversation.messages.length;
        if (isFetchingTip) return;

        const shouldFetchTip = messageCount >= 3 && messageCount % 3 === 0 && messageCount !== lastTipMessageCount;

        if (shouldFetchTip) {
            const fetchTip = async () => {
                setIsFetchingTip(true);
                setLastTipMessageCount(messageCount);
                try {
                    const tip = await getLiveChatCoachingTip(conversation.messages);
                    setCoachingTip(tip);
                    setHasNewTip(true);
                } catch (error) {
                    console.error("Failed to fetch live coach tip", error);
                } finally {
                    setIsFetchingTip(false);
                }
            };
            fetchTip();
        }
    }, [conversation.messages, isFetchingTip, lastTipMessageCount]);
    
    // Proactive Date Suggestion Effect
    useEffect(() => {
        const messageCount = conversation.messages.length;
        if (messageCount === 0) return;
        const lastMessage = conversation.messages[messageCount - 1];

        const shouldCheck =
            messageCount >= 6 &&
            lastMessage?.senderId === otherParticipant.id &&
            !isSuggestionDismissed &&
            !isCheckingSuggestion &&
            !dateSuggestion;

        if (shouldCheck) {
            const checkSuggestion = async () => {
                setIsCheckingSuggestion(true);
                try {
                    const suggestion = await getProactiveDateSuggestion(conversation.messages, currentUser, otherParticipant);
                    if (suggestion.shouldSuggest) {
                        setDateSuggestion(suggestion);
                    }
                } catch (error) {
                    console.error("Failed to check for proactive date suggestion", error);
                } finally {
                    setIsCheckingSuggestion(false);
                }
            };

            const timer = setTimeout(checkSuggestion, 2000);
            return () => clearTimeout(timer);
        }
    }, [conversation.messages, currentUser, otherParticipant, isSuggestionDismissed, isCheckingSuggestion, dateSuggestion]);


    // Effect for closing popovers on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
    
            if (activePopover.name === 'plusMenu' && plusMenuRef.current && !plusMenuRef.current.contains(target) && plusButtonRef.current && !plusButtonRef.current.contains(target)) {
                setActivePopover({ name: 'closed' });
            }
            if (activePopover.name === 'ghostwriter' && ghostwriterRef.current && !ghostwriterRef.current.contains(target) && plusButtonRef.current && !plusButtonRef.current.contains(target)) {
                setActivePopover({ name: 'closed' });
            }
            if (activePopover.name === 'liveCoachTip' && tipPopoverRef.current && !tipPopoverRef.current.contains(target) && tipButtonRef.current && !tipButtonRef.current.contains(target)) {
                setActivePopover({ name: 'closed' });
            }
             if (activePopover.name === 'headerMenu' && headerMenuRef.current && !headerMenuRef.current.contains(target) && headerButtonRef.current && !headerButtonRef.current.contains(target)) {
                setActivePopover({ name: 'closed' });
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [activePopover.name]);

    // Effect for conversation vibe analysis
    useEffect(() => {
        const fetchVibe = async () => {
            if (isFetchingVibe) return;
            setIsFetchingVibe(true);
            try {
                const newVibe = await analyzeConversationVibe(conversation.messages);
                setVibe(newVibe);
            } catch (error) {
                console.error("Failed to fetch conversation vibe:", error);
            } finally {
                setIsFetchingVibe(false);
            }
        };

        if (isBlindDateActive && conversation.messages.length >= 2) {
            if (vibeFetchTimer.current) {
                clearTimeout(vibeFetchTimer.current);
            }
            vibeFetchTimer.current = window.setTimeout(fetchVibe, 3000);
        } else {
            setVibe(null);
        }

        return () => {
            if (vibeFetchTimer.current) {
                clearTimeout(vibeFetchTimer.current);
            }
        };
    }, [conversation.messages, isBlindDateActive, isFetchingVibe]);

    const blobToBase64 = (blob: Blob): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = (reader.result as string)?.split(',')[1];
                if(base64) {
                    resolve(base64);
                } else {
                    reject(new Error("Failed to convert blob to base64"));
                }
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim()) {
            handleSendUserMessage({ text: newMessage.trim() });
        }
    }
    
    const handleStartRecording = () => {
        setNewMessage('');
        startRecording();
    };

    const handleSendAudio = () => {
        if (recordedAudioUrl) {
            handleSendUserMessage({ audioUrl: recordedAudioUrl });
        }
    };

    const handleGetSuggestions = async () => {
        setInputActionState({ name: 'loadingSuggestions' });
        setActivePopover({ name: 'closed' });
        try {
          const result = await generateChatReply(conversation.messages);
          setSuggestions(result.split('\n').filter(s => s.trim()));
        } catch (error) {
          console.error("Failed to generate chat reply suggestions", error);
          setSuggestions(["Couldn't get suggestions right now."]);
        } finally {
          setInputActionState({ name: 'idle' });
        }
    }
    
    const useSuggestion = (suggestion: string) => {
        handleSendUserMessage({ text: suggestion });
    }

    const handleRewrite = async (toneOverride?: string) => {
        const toneToUse = toneOverride || rewriteTone;
        if (!newMessage.trim() || !toneToUse.trim() || inputActionState.name !== 'idle') return;
        
        setInputActionState({ name: 'rewriting' });
        setActivePopover({ name: 'closed' });
        setSuggestions([]);
        const originalMessage = newMessage.trim();
        
        setNewMessage('AI is rewriting...');
        
        try {
            const result = await rewriteMessage(conversation.messages, originalMessage, toneToUse);
            setNewMessage(result);
        } catch (error) {
            console.error("Rewrite failed:", error);
            setNewMessage(originalMessage);
        } finally {
            setInputActionState({ name: 'idle' });
            setRewriteTone('');
        }
    };

    const handleSuggestDate = (suggestionText: string) => {
        setNewMessage(suggestionText);
        setIsDateIdeaModalOpen(false);
    };

    const handleGenerateFromAudio = async () => {
        if (!recordedAudioBlob || inputActionState.name !== 'idle') return;
    
        setInputActionState({ name: 'generatingFromAudio' });
        setSuggestions([]);
    
        try {
            const audioBase64 = await blobToBase64(recordedAudioBlob);
            const result = await generateReplyFromAudio(conversation.messages, audioBase64, recordedAudioBlob.type);
            setSuggestions(result.split('\n').filter(s => s.trim()));
            handleDeleteRecording();
        } catch (error) {
            console.error("Audio reply generation failed", error);
            setSuggestions(["Sorry, I couldn't generate replies from that audio."]);
            handleDeleteRecording();
        } finally {
            setInputActionState({ name: 'idle' });
        }
    };

    const handleToggleSafeMode = (enabled: boolean) => {
        onUpdateConversation({ isSafeModeEnabled: enabled });
    };

    const toggleTipPopover = () => {
        if (coachingTip) {
            setActivePopover(popover => popover.name === 'liveCoachTip' ? { name: 'closed' } : { name: 'liveCoachTip' });
            setHasNewTip(false);
        }
    };

    const handleReveal = async () => {
      if (!otherParticipant) return;
      setIsRevealing(true);
      try {
        const report = await generateBlindDateRevealReport(conversation, currentUser, otherParticipant);
        handleSendSystemMessage({
          text: "The grand reveal! Here's a little summary of your connection.",
          revealReport: report,
        });
        onUpdateConversation({ blindDateState: 'revealed' });
      } catch (error) {
        console.error("Failed to generate reveal report", error);
        onUpdateConversation({ blindDateState: 'revealed' });
        handleSendSystemMessage({
          text: "The grand reveal! You can now see each other's profiles.",
        });
      } finally {
        setIsRevealing(false);
      }
    };

    const handleStartGame = (statements: string[], lieIndex: number) => {
        if (!otherParticipant) return;
        const newGame: TwoTruthsGame = {
            id: `2t1l-${Date.now()}`,
            state: 'guessing',
            initiatorId: currentUser.id,
            guesserId: otherParticipant.id,
            statements,
            lieIndex,
            guess: null,
        };
        onUpdateConversation({ twoTruthsGame: newGame });
        setIsTwoTruthsModalOpen(false);
    };

    const handleEndGame = () => {
        onUpdateConversation({ twoTruthsGame: undefined });
    };

    const handleGuess = async (guessIndex: number) => {
        if (!conversation.twoTruthsGame) return;
        
        const game = conversation.twoTruthsGame;
        const wasCorrect = guessIndex === game.lieIndex;

        const updatedGameWithGuess: TwoTruthsGame = {
            ...game,
            state: 'completed',
            guess: guessIndex,
        };
        onUpdateConversation({ twoTruthsGame: updatedGameWithGuess });

        try {
            const commentary = await getTwoTruthsAICommentary(
                game.statements,
                game.statements[game.lieIndex],
                game.statements[guessIndex],
                wasCorrect
            );
            
            const finalGame: TwoTruthsGame = {
                ...updatedGameWithGuess,
                aiCommentary: commentary,
            };
            onUpdateConversation({ twoTruthsGame: finalGame });
        } catch (e) {
            console.error("Failed to generate game commentary:", e);
        }
    };

    const LiveCoachPopover = () => (
        <div ref={tipPopoverRef} className="absolute top-full right-4 mt-2 w-full max-w-xs bg-white rounded-xl shadow-2xl p-4 z-20 border border-rose-gold/20">
            <div className="flex items-start gap-3">
                <div className="p-1.5 bg-rose-gold/10 rounded-full mt-1">
                    <LightBulbIcon className="w-6 h-6 text-rose-gold" />
                </div>
                <div className="flex-1">
                    <h4 className="font-bold text-deep-teal">Live Coach Tip</h4>
                    <p className="text-sm text-slate-600 mt-1">{coachingTip?.tip}</p>
                </div>
                <button onClick={() => setActivePopover({ name: 'closed' })} className="text-slate-400 hover:text-slate-700">
                    <CloseIcon className="w-5 h-5"/>
                </button>
            </div>
        </div>
    );
    
    const BlindDateHeader = () => {
      const messagesToReveal = 5;
      const messagesExchanged = Math.max(0, conversation.messages.filter(m => m.senderId !== 0).length);
      const progress = Math.min((messagesExchanged / messagesToReveal) * 100, 100);

      return (
          <div className="p-4 bg-deep-teal text-white text-center border-b border-rose-gold/20">
              <h3 className="font-bold text-lg">Blind Date in Progress!</h3>
              {progress < 100 ? (
                  <>
                      <p className="text-sm opacity-80 mt-1">Exchange {messagesToReveal - messagesExchanged} more message{messagesToReveal - messagesExchanged === 1 ? '' : 's'} to reveal your match.</p>
                      <div className="w-full bg-white/20 rounded-full h-2.5 mt-2">
                          <div className="bg-rose-gold h-2.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                      </div>
                  </>
              ) : (
                  <>
                      <p className="text-sm opacity-80 mt-1">You've unlocked the reveal!</p>
                      <Button onClick={handleReveal} className="mt-2 !bg-rose-gold !text-white !py-2 !px-4 !text-sm" disabled={isRevealing}>
                          {isRevealing ? 'Revealing...' : 'Reveal Profile'}
                      </Button>
                  </>
              )}
          </div>
      );
    };

    const CallRequestBanner: React.FC<{
        conversation: Conversation;
        currentUser: UserProfile;
        otherParticipant: UserProfile;
        onAccept: () => void;
        onDecline: () => void;
    }> = ({ conversation, currentUser, otherParticipant, onAccept, onDecline }) => {
        const initiatorId = conversation.videoCallState?.initiatorId;
        const initiator = initiatorId === currentUser.id ? currentUser : otherParticipant;
        const isRecipient = currentUser.id !== initiatorId;
    
        if (!isRecipient) {
            return (
                <div className="p-3 bg-slate-100 text-center text-sm text-slate-600 font-semibold border-t border-slate-200">
                    Waiting for {otherParticipant.name} to respond to your video call request...
                </div>
            )
        }
    
        return (
            <div className="p-3 bg-rose-gold/10 text-center border-t border-rose-gold/20">
                <p className="font-semibold text-deep-teal mb-2">{initiator.name} would like to start a video call.</p>
                <div className="flex justify-center gap-3">
                    <Button onClick={onDecline} variant="secondary" className="!bg-red-100 !border-red-300 !text-red-700">Decline</Button>
                    <Button onClick={onAccept} className="!bg-green-500 hover:!bg-green-600">Accept</Button>
                </div>
            </div>
        );
    };

    const participantForHeader = isBlindDateActive ? {
      name: "Mystery Match",
      profilePicture: "https://i.imgur.com/8soO3a2.png",
    } : otherParticipant;

    const isGeneratingSuggestions = inputActionState.name === 'loadingSuggestions' || inputActionState.name === 'generatingFromAudio';
    const canvasUnlocked = conversation.coupleCanvas?.unlocked;

    const messagesWithUIElements = useMemo(() => {
        const elements: React.ReactNode[] = [];
        let lastDate: string | null = null;
    
        conversation.messages.forEach((message, index) => {
            const messageDate = new Date(message.timestamp).toDateString();
            if (messageDate !== lastDate) {
                elements.push(<DateSeparator key={`date-${messageDate}`} date={new Date(message.timestamp)} />);
                lastDate = messageDate;
            }
    
            const prevMessage = conversation.messages[index - 1];
            const nextMessage = conversation.messages[index + 1];
            const FIVE_MINUTES = 5 * 60 * 1000;
    
            const isGroupStart = !prevMessage || prevMessage.senderId !== message.senderId || message.senderId === 0 || prevMessage.senderId === 0 || (new Date(message.timestamp).getTime() - new Date(prevMessage.timestamp).getTime() > FIVE_MINUTES);
            const isGroupEnd = !nextMessage || nextMessage.senderId !== message.senderId || message.senderId === 0 || nextMessage.senderId === 0 ||(new Date(nextMessage.timestamp).getTime() - new Date(message.timestamp).getTime() > FIVE_MINUTES);
            
            let groupPosition: 'single' | 'start' | 'middle' | 'end' = 'middle';
            if (isGroupStart && isGroupEnd) groupPosition = 'single';
            else if (isGroupStart) groupPosition = 'start';
            else if (isGroupEnd) groupPosition = 'end';
    
            elements.push(
                <ChatMessage 
                    key={`${message.timestamp}-${index}`} 
                    message={message} 
                    isCurrentUser={message.senderId === currentUser.id} 
                    isSafeMode={conversation.isSafeModeEnabled ?? false}
                    onSendIcebreaker={(text) => handleSendUserMessage({ text })}
                    onReply={(messageToReply) => setReplyingTo(messageToReply)}
                    onToggleReaction={handleToggleReaction}
                    currentUser={currentUser}
                    otherParticipant={otherParticipant}
                    groupPosition={groupPosition}
                />
            );
        });
        return elements;
    }, [conversation.messages, currentUser.id, otherParticipant]);


    return (
        <div className="flex flex-col h-full bg-white shadow-lg md:rounded-r-2xl">
            {isDateIdeaModalOpen && (
                <DateIdeaModal
                    currentUser={currentUser}
                    otherProfile={otherParticipant}
                    onClose={() => setIsDateIdeaModalOpen(false)}
                    onSuggest={handleSuggestDate}
                />
            )}
            {isAnalysisModalOpen && (
                <ChatAnalysisModal
                    conversation={conversation}
                    onClose={() => setIsAnalysisModalOpen(false)}
                />
            )}
             {isMemoriesModalOpen && (
                <SharedMemoriesModal
                    conversation={conversation}
                    currentUser={currentUser}
                    otherParticipant={otherParticipant}
                    onClose={() => setIsMemoriesModalOpen(false)}
                    onUpdateConversation={onUpdateConversation}
                />
            )}
            {isTwoTruthsModalOpen && (
                <StartTwoTruthsModal 
                    onClose={() => setIsTwoTruthsModalOpen(false)}
                    onStartGame={handleStartGame}
                />
            )}
            {/* Header */}
            <div className="flex items-center p-4 border-b border-slate-200">
                <button onClick={onBack} className="md:hidden p-2 mr-2 text-slate-500 hover:text-deep-teal">
                    <ArrowLeftIcon />
                </button>
                <img src={participantForHeader.profilePicture} alt={participantForHeader.name} className={`w-10 h-10 rounded-full object-cover ${isBlindDateActive ? 'filter blur-sm' : ''}`} />
                 <div className="ml-3 flex-grow min-w-0">
                    <h2 className="text-lg font-bold text-deep-teal truncate">{participantForHeader.name}</h2>
                    {!isBlindDateActive && (
                        otherParticipant.presence.status === 'online' ? (
                            <p className="text-xs text-green-500 font-semibold flex items-center gap-1">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                Online
                            </p>
                        ) : (
                            <p className="text-xs text-slate-400">
                                Last seen {formatLastSeen(otherParticipant.presence.lastSeen)}
                            </p>
                        )
                    )}
                </div>
                <div className="ml-auto flex items-center gap-1 md:gap-2">
                     <button
                        onClick={() => onUpdateConversation({ videoCallState: { status: 'requesting', initiatorId: currentUser.id }})}
                        className="p-2 text-rose-gold hover:bg-rose-gold/10 rounded-full"
                        aria-label="Start video call"
                        disabled={isBlindDateActive || conversation.videoCallState?.status === 'requesting'}
                    >
                        <VideoCameraIcon className="w-6 h-6" />
                    </button>
                    <div className="relative">
                        <button 
                            ref={headerButtonRef}
                            onClick={() => setActivePopover(prev => prev.name === 'headerMenu' ? { name: 'closed' } : { name: 'headerMenu' })}
                            className="p-2 text-slate-500 hover:bg-slate-100 rounded-full"
                            aria-label="More options"
                        >
                           <EllipsisVerticalIcon className="w-6 h-6" />
                        </button>
                        {activePopover.name === 'headerMenu' && (
                            <div ref={headerMenuRef} className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 z-20 p-2 animate-in fade-in slide-in-from-top-2 duration-200">
                                <button onClick={() => setIsAnalysisModalOpen(true)} className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700">
                                    <BrainCircuitIcon className="w-5 h-5"/>
                                    <span>Chat Analysis</span>
                                </button>
                                <button onClick={() => setIsMemoriesModalOpen(true)} className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700">
                                    <TrophyIcon className="w-5 h-5"/>
                                    <span>Shared Memories</span>
                                </button>
                                <div className="my-1 border-t border-slate-200"></div>
                                <div className="px-3 py-2">
                                    <ToggleSwitch label="Safe Mode" enabled={conversation.isSafeModeEnabled ?? false} onChange={handleToggleSafeMode} />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {/* End Header */}

            {isBlindDateActive && <BlindDateHeader />}
            {conversation.videoCallState?.status === 'requesting' && (
                <CallRequestBanner 
                    conversation={conversation}
                    currentUser={currentUser}
                    otherParticipant={otherParticipant}
                    onAccept={() => onStartCall(conversation)}
                    onDecline={() => onUpdateConversation({ videoCallState: { status: 'ended' } })}
                />
            )}
            {isBlindDateActive && <ConversationVibe vibe={vibe} />}

            {canvasUnlocked && (
                <div className="flex-shrink-0 border-b border-slate-200 bg-slate-50">
                    <nav className="flex space-x-2 px-4" aria-label="Tabs">
                        <button onClick={() => setActiveTab('chat')} className={`whitespace-nowrap flex items-center gap-2 py-3 px-3 border-b-2 font-semibold text-sm ${activeTab === 'chat' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-slate-500 hover:text-brand-primary'}`}>
                            <ChatBubbleLeftRightIcon className="w-5 h-5"/> Chat
                        </button>
                        <button onClick={() => setActiveTab('canvas')} className={`whitespace-nowrap flex items-center gap-2 py-3 px-3 border-b-2 font-semibold text-sm ${activeTab === 'canvas' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-slate-500 hover:text-brand-primary'}`}>
                            <PaintBrushIcon className="w-5 h-5"/> Couple's Canvas
                        </button>
                    </nav>
                </div>
            )}

            {activeTab === 'chat' ? (
                <div className="flex-1 p-6 flex flex-col overflow-y-auto custom-scrollbar scroll-fade chat-bg">
                    {messagesWithUIElements}
                    {conversation.vibeCheck && <VibeCheckCard vibeCheck={conversation.vibeCheck} currentUser={currentUser} otherParticipant={otherParticipant} onSubmitAnswer={submitVibeCheckAnswer} onSendIcebreaker={(text) => handleSendUserMessage({ text })} isAnalyzing={isVibeCheckAnalyzing} />}
                    {conversation.twoTruthsGame && <TwoTruthsAndALieCard game={conversation.twoTruthsGame} currentUser={currentUser} otherParticipant={otherParticipant} onGuess={handleGuess} onEndGame={handleEndGame} />}
                    {conversation.connectionCrest && <ConnectionCrestComponent crest={conversation.connectionCrest} />}
                    {conversation.lastVideoCallReport && <VideoCallReportCard report={conversation.lastVideoCallReport} />}
                    {conversation.typingUserIds?.includes(otherParticipant.id) && <TypingIndicator otherParticipant={otherParticipant} />}
                    <div ref={messagesEndRef} />
                </div>
            ) : (
                <div className="flex-1 overflow-y-auto no-scrollbar">
                    <CoupleCanvasView 
                        conversation={conversation}
                        currentUser={currentUser}
                        otherParticipant={otherParticipant}
                        onUpdateConversation={onUpdateConversation}
                    />
                </div>
            )}
            
            <div className="p-4 border-t border-slate-200 bg-white/70">
                {/* AI Banners: Date Suggestion */}
                {dateSuggestion && !isSuggestionDismissed && (
                    <div className="mb-2 p-3 bg-rose-gold/10 border border-rose-gold/20 rounded-lg flex items-center justify-between gap-2">
                        <div className="flex items-start gap-2">
                            <CalendarDaysIcon className="w-5 h-5 text-rose-gold mt-0.5 flex-shrink-0"/>
                            <div>
                               <p className="font-semibold text-sm text-deep-teal">Ready for the next step?</p>
                               <p className="text-xs text-slate-600">{dateSuggestion.reason}</p>
                            </div>
                        </div>
                        <div className="flex-shrink-0 flex items-center gap-1">
                            <Button onClick={() => setNewMessage(dateSuggestion.suggestionText)} className="!text-xs !py-1 !px-2">Use Suggestion</Button>
                            <button onClick={() => setIsSuggestionDismissed(true)} className="p-1 text-slate-400 hover:text-slate-600"><CloseIcon className="w-4 h-4"/></button>
                        </div>
                    </div>
                )}
                {/* Loading indicator for manual AI actions */}
                {isGeneratingSuggestions && (
                    <div className="mb-2 p-3 bg-slate-100 rounded-lg text-center text-slate-500">
                        AI is thinking of replies...
                    </div>
                )}
                
                {/* Audio Recorder UI */}
                {isRecording ? (
                    <div className="flex items-center gap-2 mb-2">
                        <VoiceVisualizer mediaStream={mediaStream} isRecording={isRecording} />
                        <Button onClick={stopRecording} className="!bg-red-600 hover:!bg-red-700 !rounded-full !p-3"><StopIcon/></Button>
                    </div>
                ) : recordedAudioUrl && (
                     <div className="flex items-center gap-2 mb-2 p-2 bg-slate-100 rounded-lg">
                        <audio src={recordedAudioUrl} controls className="h-10 flex-grow"/>
                        <div className="flex gap-1">
                            <Button onClick={handleGenerateFromAudio} variant="secondary" className="!text-xs !py-1 !px-2">Suggest Replies</Button>
                            <Button onClick={handleSendAudio} className="!text-xs !py-1 !px-2">Send Audio</Button>
                            <button onClick={handleDeleteRecording} className="p-2 text-slate-500 hover:text-red-500"><TrashIcon className="w-4 h-4"/></button>
                        </div>
                    </div>
                )}
                
                 {replyingTo && (
                    <div className="bg-slate-200 p-2 rounded-t-lg text-sm text-slate-600 flex justify-between items-center">
                        <div className="flex items-center gap-2 truncate">
                           <ReplyIcon className="w-4 h-4 flex-shrink-0"/>
                           <div className="truncate">
                                <span className="font-semibold">Replying to:</span> "{replyingTo.text}"
                           </div>
                        </div>
                        <button onClick={() => setReplyingTo(null)}><CloseIcon className="w-4 h-4"/></button>
                    </div>
                )}
                
                {/* Main Input Form */}
                <form onSubmit={handleSubmit} className="flex items-end space-x-2">
                    {/* Plus Menu Button & Popover */}
                    <div className="relative">
                       <button
                            ref={plusButtonRef}
                            type="button"
                            onClick={() => setActivePopover(p => p.name === 'plusMenu' ? { name: 'closed' } : { name: 'plusMenu' })}
                            className="p-2 text-slate-500 hover:text-brand-primary rounded-full transition-colors"
                       >
                           <PlusIcon className="w-6 h-6"/>
                       </button>
                       {activePopover.name === 'plusMenu' && (
                           <div ref={plusMenuRef} className="absolute bottom-full left-0 mb-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 z-20 p-2">
                                <button onClick={() => setIsDateIdeaModalOpen(true)} className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700">
                                   <CalendarDaysIcon className="w-5 h-5"/>
                                   <span>Suggest a Date</span>
                                </button>
                               <button onClick={() => { setIsTwoTruthsModalOpen(true); setActivePopover({ name: 'closed' }); }} className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700">
                                   <PuzzlePieceIcon className="w-5 h-5"/>
                                   <span>Two Truths & a Lie</span>
                                </button>
                               <button onClick={() => { initiateVibeCheck(); setActivePopover({ name: 'closed' }); }} disabled={isVibeCheckLoading} className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700">
                                   <QuestionMarkCircleIcon className="w-5 h-5"/>
                                   <span>Start a Vibe Check</span>
                                </button>
                           </div>
                       )}
                    </div>

                    <textarea
                        ref={textareaRef}
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } }}
                        placeholder="Type a message..."
                        className="flex-1 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent transition resize-none max-h-32"
                        rows={1}
                        disabled={inputActionState.name !== 'idle' || isRecording}
                    />
                    
                    {newMessage ? (
                        <Button type="submit" className="!p-2.5 !rounded-full">
                            <PaperAirplaneIcon className="w-6 h-6"/>
                        </Button>
                    ) : (
                        <button type="button" onClick={handleStartRecording} className="p-2.5 text-slate-500 hover:text-brand-primary rounded-full" disabled={isRecording}>
                            <MicrophoneIcon className="w-6 h-6"/>
                        </button>
                    )}

                    {/* AI Tools Button & Popover */}
                    <div className="relative">
                        <button
                           ref={tipButtonRef}
                           type="button"
                           onClick={toggleTipPopover}
                           className="p-2 text-slate-500 hover:text-brand-primary rounded-full"
                           disabled={isFetchingTip}
                        >
                           {isFetchingTip ? (
                               <div className="w-6 h-6 animate-spin rounded-full border-2 border-slate-500 border-t-transparent"></div>
                           ) : (
                               <>
                                   <LightBulbIcon className="w-6 h-6"/>
                                   {!isFetchingTip && hasNewTip && <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-rose-gold ring-2 ring-white" />}
                               </>
                           )}
                        </button>
                        {activePopover.name === 'liveCoachTip' && coachingTip && <LiveCoachPopover />}
                    </div>
                </form>

                {/* AI-generated Quick Replies */}
                {suggestions.length > 0 && (
                    <div className="pt-3 border-t border-slate-200/60 mt-3">
                        <div className="flex flex-wrap gap-2">
                            {suggestions.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => useSuggestion(s)}
                                    className="px-3 py-1.5 text-sm bg-rose-gold/10 text-rose-gold font-semibold rounded-full hover:bg-rose-gold/20 transition-colors animate-in fade-in"
                                    style={{ animationDelay: `${i * 100}ms` }}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export const ChatView: React.FC<ChatViewProps> = ({
    conversations,
    currentUser,
    allProfiles,
    activeConversationId,
    onSelectConversation,
    onSendMessage,
    onUpdateConversation,
    onStartCall,
    onMarkConversationAsRead,
}) => {
    const activeConversation = useMemo(() => 
        conversations.find(c => c.id === activeConversationId),
        [conversations, activeConversationId]
    );

    const otherParticipant = useMemo(() => {
        if (!activeConversation) return null;
        const otherId = activeConversation.participantIds.find(id => id !== currentUser.id);
        return allProfiles.find(p => p.id === otherId) || null;
    }, [activeConversation, currentUser.id, allProfiles]);

    const profilesById = useMemo(() => new Map(allProfiles.map(p => [p.id, p])), [allProfiles]);
    
    const conversationList = (
         <div className="space-y-1">
            {conversations.length > 0 ? (
                conversations.map(conv => {
                    const otherId = conv.participantIds.find(id => id !== currentUser.id);
                    const otherUser = otherId ? profilesById.get(otherId) : null;
                    if (!otherUser) return null;
                    
                    const hasUnread = conv.messages.some(m => m.senderId !== currentUser.id && m.status !== 'read');
                    const hasUnreadPriority = conv.messages.some(m => m.senderId !== currentUser.id && m.status !== 'read' && m.isPriority);

                    return (
                        <ConversationListItem
                            key={conv.id}
                            conversation={conv}
                            otherParticipant={otherUser}
                            isActive={activeConversationId === conv.id}
                            hasUnread={hasUnread}
                            hasUnreadPriority={hasUnreadPriority}
                            onClick={() => onSelectConversation(conv.id)}
                        />
                    )
                })
            ) : (
                 <div className="text-center py-16">
                    <ChatBubbleLeftRightIcon className="w-16 h-16 mx-auto text-slate-300"/>
                    <h3 className="mt-4 text-xl font-bold font-serif text-deep-teal">No conversations yet</h3>
                    <p className="text-slate-500 mt-2">Find a match and start a conversation to see it here.</p>
                </div>
            )}
        </div>
    );
    
    // On small screens, show either the list or the chat window.
    // On medium and up, show both.
    return (
        <div className="flex-grow flex flex-col md:flex-row h-full max-h-full overflow-hidden">
            {/* Conversation List Sidebar (for md and up, or when no conversation is active on mobile) */}
            <div className={`w-full md:w-1/3 lg:w-1/4 border-r border-slate-200 overflow-y-auto no-scrollbar scroll-fade h-full p-2 ${activeConversationId ? 'hidden md:block' : 'block'}`}>
                <h2 className="text-3xl font-bold font-serif text-deep-teal my-4 px-2">Chats</h2>
                {conversationList}
            </div>

            {/* Chat Window */}
            <div className={`flex-1 h-full ${activeConversationId ? 'block' : 'hidden md:flex'}`}>
                {activeConversation && otherParticipant ? (
                    <ChatWindow
                        conversation={activeConversation}
                        currentUser={currentUser}
                        otherParticipant={otherParticipant}
                        onSendMessage={(message) => onSendMessage(activeConversation.id, message)}
                        onUpdateConversation={(updates) => onUpdateConversation(activeConversation.id, updates)}
                        onBack={() => onSelectConversation(null)}
                        onStartCall={onStartCall}
                        onMarkConversationAsRead={() => onMarkConversationAsRead(activeConversation.id)}
                    />
                ) : (
                     <div className="hidden md:flex flex-col items-center justify-center text-center w-full h-full bg-slate-50">
                        <ChatBubbleLeftRightIcon className="w-16 h-16 mx-auto text-slate-300"/>
                        <h3 className="mt-4 text-xl font-bold font-serif text-deep-teal">Select a conversation</h3>
                        <p className="text-slate-500 mt-2">Choose a chat from the left to continue your conversation.</p>
                    </div>
                )}
            </div>
        </div>
    );
};