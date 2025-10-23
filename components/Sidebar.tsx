import React from 'react';
import { HomeIcon, HeartIcon, ChatBubbleLeftRightIcon, SparklesIcon, TrophyIcon, BookOpenIcon, BuildingStorefrontIcon, CloseIcon } from './IconComponents';

interface SidebarProps {
    view: 'home' | 'matches' | 'chats' | 'coach' | 'game' | 'journal' | 'store';
    onViewChange: (view: 'home' | 'matches' | 'chats' | 'coach' | 'game' | 'journal' | 'store') => void;
    chatNotificationCount?: number;
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

const NavLink: React.FC<{
    isActive: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    notificationCount?: number;
    children: React.ReactNode;
}> = ({ isActive, onClick, icon, notificationCount, children }) => {
    return (
        <a
            href="#"
            onClick={(e) => { e.preventDefault(); onClick(); }}
            className={`flex items-center p-3 my-1 rounded-lg transition-colors duration-200 relative ${isActive ? 'bg-brand-primary/10 text-brand-primary font-semibold' : 'text-slate-600 hover:bg-slate-200/50'}`}
        >
            {icon}
            <span className="ml-3">{children}</span>
            {notificationCount && notificationCount > 0 && (
                <span className="ml-auto inline-flex items-center justify-center h-6 w-6 rounded-full bg-brand-primary text-white text-xs font-bold">
                    {notificationCount}
                </span>
            )}
        </a>
    );
};

export const Sidebar: React.FC<SidebarProps> = ({ view, onViewChange, chatNotificationCount, isOpen, setIsOpen }) => {
    const handleViewChange = (newView: 'home' | 'matches' | 'chats' | 'coach' | 'game' | 'journal' | 'store') => {
        onViewChange(newView);
        setIsOpen(false);
    };

    return (
        <>
            {/* Backdrop for mobile */}
            <div
                className={`fixed inset-0 bg-black/50 z-40 transition-opacity lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={() => setIsOpen(false)}
            ></div>

            {/* Sidebar */}
            <aside className={`fixed top-0 left-0 h-full bg-white border-r border-slate-200 z-50 w-64 transform transition-transform lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-4 flex justify-between items-center border-b border-slate-200 h-16">
                     <div className="flex items-center text-gray-800 cursor-pointer" onClick={() => handleViewChange('home')}>
                        <HeartIcon className="w-7 h-7 text-brand-primary mr-2" />
                        <h1 className="text-xl font-serif font-bold">
                        SoulMate <span className="text-brand-primary">AI</span>
                        </h1>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="lg:hidden text-slate-500 hover:text-slate-800">
                        <CloseIcon />
                    </button>
                </div>
                <nav className="p-4">
                    <NavLink isActive={view === 'home'} onClick={() => handleViewChange('home')} icon={<HomeIcon className="w-6 h-6"/>}>Home</NavLink>
                    <NavLink isActive={view === 'matches'} onClick={() => handleViewChange('matches')} icon={<HeartIcon className="w-6 h-6"/>}>Matches</NavLink>
                    <NavLink isActive={view === 'chats'} onClick={() => handleViewChange('chats')} icon={<ChatBubbleLeftRightIcon className="w-6 h-6"/>} notificationCount={chatNotificationCount}>Chats</NavLink>
                    <NavLink isActive={view === 'store'} onClick={() => handleViewChange('store')} icon={<BuildingStorefrontIcon className="w-6 h-6"/>}>Store</NavLink>
                    <NavLink isActive={view === 'game'} onClick={() => handleViewChange('game')} icon={<TrophyIcon className="w-6 h-6"/>}>Game Zone</NavLink>
                    <NavLink isActive={view === 'journal'} onClick={() => handleViewChange('journal')} icon={<BookOpenIcon className="w-6 h-6"/>}>Journal</NavLink>
                    <NavLink isActive={view === 'coach'} onClick={() => handleViewChange('coach')} icon={<SparklesIcon className="w-6 h-6"/>}>AI Coach</NavLink>
                </nav>
            </aside>
        </>
    );
};