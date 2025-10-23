import { useState, useEffect, useCallback } from 'react';

const SWIPE_LIMIT = 100;
const STORAGE_KEY = 'swipeLimitData';

interface SwipeLimitData {
  count: number;
  date: string; // YYYY-MM-DD
}

const getTodayDateString = () => {
    return new Date().toISOString().split('T')[0];
}

const getTimeUntilMidnight = (): string => {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const diffMs = midnight.getTime() - now.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
        return `${hours} hour${hours > 1 ? 's' : ''}`;
    }
    return `${minutes} minute${minutes > 1 ? 's' : ''}`;
};


export const useSwipeLimit = () => {
    const [swipesRemaining, setSwipesRemaining] = useState(SWIPE_LIMIT);
    const [timeUntilReset, setTimeUntilReset] = useState(getTimeUntilMidnight());

    useEffect(() => {
        const checkAndSetSwipes = () => {
            const storedData = localStorage.getItem(STORAGE_KEY);
            const today = getTodayDateString();
            
            if (storedData) {
                try {
                    const data: SwipeLimitData = JSON.parse(storedData);
                    if (data.date === today) {
                        setSwipesRemaining(SWIPE_LIMIT - data.count);
                    } else {
                        // It's a new day, reset.
                        localStorage.setItem(STORAGE_KEY, JSON.stringify({ count: 0, date: today }));
                        setSwipesRemaining(SWIPE_LIMIT);
                    }
                } catch (e) {
                    // Data is corrupt, reset.
                    localStorage.setItem(STORAGE_KEY, JSON.stringify({ count: 0, date: today }));
                    setSwipesRemaining(SWIPE_LIMIT);
                }
            } else {
                // No data, initialize.
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ count: 0, date: today }));
                setSwipesRemaining(SWIPE_LIMIT);
            }
        };

        checkAndSetSwipes();

        // Update time remaining every minute
        const interval = setInterval(() => {
            setTimeUntilReset(getTimeUntilMidnight());
        }, 60000);

        return () => clearInterval(interval);

    }, []);

    const recordSwipe = useCallback(() => {
        setSwipesRemaining(prev => {
            if (prev <= 0) return 0;
            
            const storedData = localStorage.getItem(STORAGE_KEY);
            const today = getTodayDateString();
            let currentCount = 0;

            if (storedData) {
                 try {
                    const data: SwipeLimitData = JSON.parse(storedData);
                     if (data.date === today) {
                        currentCount = data.count;
                    }
                 } catch(e) { /* Corrupt data, will be overwritten */ }
            }

            const newCount = currentCount + 1;
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ count: newCount, date: today }));

            return SWIPE_LIMIT - newCount;
        });
    }, []);

    const addSwipes = useCallback((amount: number) => {
        const today = getTodayDateString();
        const storedData = localStorage.getItem(STORAGE_KEY);
        let currentCount = 0;

        if (storedData) {
            try {
                const data: SwipeLimitData = JSON.parse(storedData);
                if (data.date === today) {
                    currentCount = data.count;
                }
            } catch (e) { /* Corrupt data */ }
        }

        const newCount = Math.max(0, currentCount - amount);
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ count: newCount, date: today }));
        setSwipesRemaining(SWIPE_LIMIT - newCount);
    }, []);

    return {
        swipesRemaining,
        hasSwipes: swipesRemaining > 0,
        recordSwipe,
        timeUntilReset,
        addSwipes,
    };
};
