import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { UserProfile, Photo, Prompt, PurchasableBadgeId } from '../types';
import { auth } from '../firebaseConfig';
import { 
    User as FirebaseUser,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    updateProfile,
    signOut,
    onAuthStateChanged
} from 'firebase/auth';

// MOCK USER PROFILE FACTORY
const createMockUserProfile = (fbUser: FirebaseUser, isNew: boolean): UserProfile => ({
    id: 1, // The current user is always ID 1 in this mock setup
    name: isNew ? fbUser.displayName || '' : 'Ananya Sharma',
    age: isNew ? 0 : 28,
    city: isNew ? '' : 'Mumbai',
    profession: isNew ? '' : 'Software Engineer',
    religion: isNew ? '' : 'Spiritual but not religious',
    height: isNew ? '' : "5'10\"",
    profilePicture: isNew ? 'https://i.imgur.com/8soO3a2.png' : 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=256&h=256&fit=crop',
    bio: isNew ? '' : 'Just a girl, standing in front of a salad, asking it to be a donut. I love exploring new cafes, hiking on weekends, and deep conversations about anything and everything.',
    story: isNew ? '' : 'I grew up in a small town with a big family, which taught me the importance of connection and laughter. I moved to the city for my career in tech, and while I love the hustle and bustle, I\'m looking for someone to share quiet moments with. My ideal partner is kind, ambitious, and has a great sense of humor. In my free time, you can find me curled up with a good book, trying out a new recipe, or planning my next travel adventure.',
    voiceProfileUrl: undefined,
    voiceProfileTranscription: undefined,
    photos: isNew ? [] : [
        { id: 1, url: 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?q=80&w=512', caption: 'Exploring the beautiful streets of Jaipur!' },
        { id: 2, url: 'https://images.unsplash.com/photo-1548142813-c348350df52b?q=80&w=512', caption: 'A candid moment.' },
        { id: 3, url: 'https://images.unsplash.com/photo-1599573423425-666a1a6d4533?q=80&w=512', caption: 'Enjoying a sunny day at the park.' },
    ],
    prompts: isNew ? [] : [
        { id: 1, question: "The key to my heart is...", answer: "A well-timed pun and a good cup of coffee." },
        { id: 2, question: "I'm looking for someone who...", answer: "Doesn't take themselves too seriously and is passionate about something." },
        { id: 3, question: "My most controversial opinion is...", answer: "Pineapple on pizza is not just acceptable, it's delicious." },
    ],
    partnerPreferences: {
        ageRange: isNew ? '' : '27-35',
        religion: isNew ? '' : 'Any',
        profession: isNew ? '' : 'Creative or Tech fields',
    },
    interestTags: isNew ? [] : ['Hiking', 'Coffee', 'Reading', 'Cooking', 'Travel', 'Dogs'],
    points: isNew ? 100 : 1200,
    ownedBadges: isNew ? [] : ['GEM'],
    equippedBadge: isNew ? undefined : 'GEM',
    isNewUser: isNew,
    isVerified: false, // Default to not verified for testing
    presence: { status: 'online' },
    priorityMessageCredits: isNew ? 3 : 5,
    superLikeCredits: isNew ? 1 : 3,
});

// This is a placeholder for your API service. It has been mocked to allow the app to run without a backend.
const apiService = {
    // Fetches the UserProfile from your backend after Firebase auth is confirmed.
    getUserProfile: async (token: string): Promise<UserProfile> => {
        // Mock implementation: always return a default user profile for the logged in user.
        const fbUser = auth.currentUser;
        if (!fbUser) {
            throw new Error("No Firebase user found to create a mock profile.");
        }
        // In a real app, you would fetch this user's specific data from your DB.
        return Promise.resolve(createMockUserProfile(fbUser, false));
    },
    // Creates a new user profile in your backend database after Firebase signup.
    createUserProfile: async (name: string, email: string, uid: string, token: string): Promise<UserProfile> => {
        // Mock implementation: create and return a default user profile.
        const fbUser = auth.currentUser;
        if (!fbUser) {
            throw new Error("No Firebase user found to create a mock profile.");
        }
        // In a real app, you would POST this to your backend and get the created profile back.
        return Promise.resolve(createMockUserProfile(fbUser, true));
    }
}

interface AuthContextType {
    user: UserProfile | null;
    setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
    firebaseUser: FirebaseUser | null;
    login: (email: string, password: string) => Promise<void>;
    signup: (name: string, email: string, password: string) => Promise<void>;
    logout: () => void;
    isInitializing: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
    const [isInitializing, setIsInitializing] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
            setIsInitializing(true);
            if (fbUser) {
                setFirebaseUser(fbUser);
                try {
                    const token = await fbUser.getIdToken();
                    // This logic assumes a new user doesn't have a profile yet.
                    // A real app might check if a profile exists before creating a new one.
                    const userProfile = await apiService.getUserProfile(token);
                    setUser(userProfile);
                } catch (error) {
                    console.error("Auth state change error:", error);
                    setUser(null); 
                    await signOut(auth); // Log out if profile fetch fails
                }
            } else {
                setFirebaseUser(null);
                setUser(null);
            }
            setIsInitializing(false);
        });
        return () => unsubscribe();
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        if (email === 'test@test.com' && password === 'password') {
            // This is a temporary login for testing purposes
            console.log("Using temporary test login.");
            const mockFbUser = {
                displayName: 'Ananya Sharma (Test)',
                email: 'test@test.com',
                uid: 'test-user-uid-123',
                getIdToken: async () => 'mock-test-token',
            } as unknown as FirebaseUser; // Cast to satisfy type, only used for mock

            const userProfile = createMockUserProfile(mockFbUser, false);
            setUser(userProfile);
            setFirebaseUser(mockFbUser);
            return;
        }

        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const token = await userCredential.user!.getIdToken();
        const userProfile = await apiService.getUserProfile(token);
        setUser(userProfile);
        setFirebaseUser(userCredential.user);
    }, []);

    const signup = useCallback(async (name: string, email: string, password: string) => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        
        const token = await userCredential.user!.getIdToken();
        const newUserProfile = await apiService.createUserProfile(name, email, userCredential.user!.uid, token);
        setUser(newUserProfile);
        setFirebaseUser(userCredential.user);
    }, []);

    const logout = useCallback(async () => {
        await signOut(auth);
        setUser(null);
        setFirebaseUser(null);
    }, []);

    const value = {
        user,
        setUser,
        firebaseUser,
        login,
        signup,
        logout,
        isInitializing
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};