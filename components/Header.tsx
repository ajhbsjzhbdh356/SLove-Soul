import React from 'react';
import { UserProfile } from '../types';
import { Button } from './Button';
import { HamburgerMenuIcon, HeartIcon } from './IconComponents';

interface HeaderProps {
    user: UserProfile;
    onLogout: () => void;
    onViewMyProfile: () => void;
    onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onLogout, onViewMyProfile, onToggleSidebar }) => {
  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 shadow-sm">
      <div className="px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
                <button onClick={onToggleSidebar} className="lg:hidden text-slate-600">
                    <HamburgerMenuIcon className="w-6 h-6"/>
                </button>
                 <div className="lg:hidden flex items-center text-gray-800">
                    <HeartIcon className="w-7 h-7 text-brand-primary mr-2" />
                    <h1 className="text-xl sm:text-2xl font-serif font-bold">
                    SoulMate <span className="text-brand-primary">AI</span>
                    </h1>
                </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
              <button onClick={onViewMyProfile} className="flex items-center gap-2 group cursor-pointer p-1 rounded-full">
                  <img src={user.profilePicture} alt={user.name} className="w-8 h-8 rounded-full object-cover group-hover:ring-2 ring-brand-primary transition-all"/>
                  <div className="hidden sm:flex flex-col items-start">
                    <span className="font-semibold text-sm text-gray-800 whitespace-nowrap group-hover:text-brand-primary transition-colors">{user.name.split(' ')[0]}</span>
                    <span className="text-xs text-slate-500 font-bold">{user.points} pts</span>
                  </div>
              </button>
              <Button variant="secondary" onClick={onLogout} className="!px-3 !py-1.5 !text-xs sm:!text-sm sm:!px-4 sm:!py-2">Logout</Button>
            </div>
        </div>
      </div>
    </header>
  );
};