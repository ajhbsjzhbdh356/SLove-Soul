import React from 'react';
import { Button } from './Button';
import { ArrowRightIcon } from './IconComponents';

interface FeatureSpotlightCardProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    onAction: () => void;
}

export const FeatureSpotlightCard: React.FC<FeatureSpotlightCardProps> = ({ icon, title, description, onAction }) => {
    return (
        <div className="p-6 rounded-2xl bg-gradient-to-br from-deep-teal to-brand-teal-dark text-white shadow-xl">
            <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="flex-shrink-0 p-4 bg-white/10 rounded-full animate-icon-pulse">
                    {icon}
                </div>
                <div className="flex-1 text-center md:text-left">
                    <p className="font-semibold text-brand-accent text-sm">Today's Spotlight</p>
                    <h3 className="text-xl font-bold font-serif">{title}</h3>
                    <p className="mt-1 text-white/90 text-sm">{description}</p>
                </div>
                <div className="flex-shrink-0">
                    <Button onClick={onAction} className="!bg-white !text-deep-teal !font-bold">
                        Try it Now <ArrowRightIcon className="w-4 h-4 ml-2" />
                    </Button>
                </div>
            </div>
        </div>
    );
};
