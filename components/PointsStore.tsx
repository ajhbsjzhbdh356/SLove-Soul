import React from 'react';
import { UserProfile, PurchasableBadgeId } from '../types';
import { Button } from './Button';
import { BuildingStorefrontIcon, SparklesIcon, LightBulbIcon, TrophyIcon, GiftIcon } from './IconComponents';
import { ALL_PURCHASABLE_BADGES, getBadgeById } from './GameView';

interface PointsStoreProps {
    currentUser: UserProfile;
    onRedeemPicks: () => void;
    onActivateBoost: (cost: number) => void;
    onBuyBadge: (badgeId: PurchasableBadgeId, cost: number) => void;
    onBuyPriorityCredits: (amount: number, cost: number) => Promise<boolean>;
    onBuyPoints: (amount: number, cost: number) => Promise<boolean>;
    loadingAction: string | null;
}

const StoreItemCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    description: string;
    cost: number;
    onPurchase: () => void;
    canAfford: boolean;
    isLoading: boolean;
    purchaseText?: string;
    currentStock?: string;
}> = ({ icon, title, description, cost, onPurchase, canAfford, isLoading, purchaseText = 'Purchase', currentStock }) => {
    return (
        <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-center text-center transition-transform duration-200 hover:scale-105">
            <div className="p-4 bg-brand-primary/10 rounded-full text-brand-primary mb-4">
                {icon}
            </div>
            <h3 className="text-xl font-bold font-serif text-deep-teal">{title}</h3>
            <p className="text-slate-500 text-sm flex-grow my-2">{description}</p>
            {currentStock && <p className="text-sm font-semibold text-slate-600 mb-3">You have: {currentStock}</p>}
            <div className="mt-auto w-full">
                <Button onClick={onPurchase} disabled={!canAfford || isLoading} className="w-full">
                    {isLoading ? <div className="w-5 h-5 animate-spin rounded-full border-2 border-white/80 border-t-white"></div> : `${purchaseText} (-${cost} pts)`}
                </Button>
            </div>
        </div>
    );
};

export const PointsStore: React.FC<PointsStoreProps> = ({ currentUser, onRedeemPicks, onActivateBoost, onBuyBadge, onBuyPriorityCredits, onBuyPoints, loadingAction }) => {
    
    const priorityCreditPackages = [
        { amount: 1, cost: 500 },
        { amount: 5, cost: 2000 },
    ];
    
    const pointPackages = [
        { amount: 500, cost: 0, title: "Freebie Pack", description: "A one-time gift to get you started!" },
        { amount: 1000, cost: 50, title: "Starter Pack", description: "A small boost to your point balance." },
        { amount: 5000, cost: 200, title: "Super Fan Bundle", description: "Get a significant number of points to unlock more features." },
    ];


    return (
        <div className="container mx-auto px-4 sm:px-6 py-8">
            <div className="text-center mb-8">
                <h2 className="text-4xl font-bold font-serif text-deep-teal flex items-center justify-center gap-3">
                    <BuildingStorefrontIcon className="w-9 h-9"/>
                    Points Store
                </h2>
                <p className="text-slate-500 mt-2 max-w-2xl mx-auto">Use the points you've earned from games and achievements to unlock premium features.</p>
            </div>

            <div className="text-center mb-10">
                <div className="inline-block p-4 bg-white rounded-full shadow-lg">
                    <span className="text-sm font-semibold text-slate-500">Your Balance</span>
                    <p className="text-5xl font-bold text-brand-primary">{currentUser.points}</p>
                </div>
            </div>

             <div className="mb-12">
                <h3 className="text-2xl font-bold font-serif text-deep-teal text-center mb-6">Features & Consumables</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Features */}
                    <StoreItemCard
                        icon={<SparklesIcon className="w-8 h-8"/>}
                        title="3 Extra Swipes"
                        description="Out of swipes for today? Purchase 3 extra swipes to continue discovering profiles."
                        cost={100}
                        onPurchase={onRedeemPicks}
                        canAfford={currentUser.points >= 100}
                        isLoading={loadingAction === 'redeem-swipes'}
                        purchaseText="Purchase"
                    />
                    <StoreItemCard
                        icon={<LightBulbIcon className="w-8 h-8"/>}
                        title="Profile Boost"
                        description="Get your profile shown to more people for 60 minutes and increase your visibility."
                        cost={200}
                        onPurchase={() => onActivateBoost(200)}
                        canAfford={currentUser.points >= 200}
                        isLoading={loadingAction === 'activate-boost'}
                        purchaseText="Activate"
                    />

                    {/* Priority Credits */}
                    {priorityCreditPackages.map(pkg => (
                        <StoreItemCard
                            key={pkg.amount}
                            icon={<TrophyIcon className="w-8 h-8"/>}
                            title={`${pkg.amount} Priority Message Credit${pkg.amount > 1 ? 's' : ''}`}
                            description={`Make your first message stand out from the crowd. Purchased credits don't expire.`}
                            cost={pkg.cost}
                            onPurchase={() => onBuyPriorityCredits(pkg.amount, pkg.cost)}
                            canAfford={currentUser.points >= pkg.cost}
                            isLoading={loadingAction === `buy-credits-${pkg.amount}`}
                            currentStock={`${currentUser.priorityMessageCredits || 0}`}
                        />
                    ))}
                </div>
            </div>

            <div className="mb-12">
                <h3 className="text-2xl font-bold font-serif text-deep-teal text-center mb-6">Point Packages</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {pointPackages.map(pkg => (
                        <StoreItemCard
                            key={pkg.amount}
                            icon={<GiftIcon className="w-8 h-8"/>}
                            title={pkg.title}
                            description={pkg.description}
                            cost={pkg.cost}
                            onPurchase={() => onBuyPoints(pkg.amount, pkg.cost)}
                            canAfford={currentUser.points >= pkg.cost}
                            isLoading={loadingAction === `buy-points-${pkg.amount}`}
                            purchaseText={`Get ${pkg.amount} pts`}
                        />
                    ))}
                </div>
            </div>
            
            <div>
                <h3 className="text-2xl font-bold font-serif text-deep-teal text-center mb-6">Profile Badges</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Badges */}
                    {ALL_PURCHASABLE_BADGES.map(badge => {
                        const isOwned = currentUser.ownedBadges?.includes(badge.id);
                        const isBuying = loadingAction === `buy-badge-${badge.id}`;
                        const BadgeIcon = badge.icon;
                        return (
                            <div key={badge.id} className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-center text-center transition-transform duration-200 hover:scale-105">
                                <div className="p-4 bg-brand-primary/10 rounded-full text-brand-primary mb-4">
                                    <BadgeIcon className="w-8 h-8"/>
                                </div>
                                <h3 className="text-xl font-bold font-serif text-deep-teal">{badge.name}</h3>
                                <p className="text-slate-500 text-sm flex-grow my-2">Purchase this badge to permanently unlock it for display on your profile.</p>
                                <div className="mt-auto w-full">
                                    {isOwned ? (
                                        <p className="font-bold text-green-600">Purchased ✔</p>
                                    ) : (
                                        <Button onClick={() => onBuyBadge(badge.id, badge.cost)} disabled={currentUser.points < badge.cost || isBuying} className="w-full">
                                            {isBuying ? <div className="w-5 h-5 animate-spin rounded-full border-2 border-white/80 border-t-white"></div> : `Purchase (-${badge.cost} pts)`}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

        </div>
    );
};
