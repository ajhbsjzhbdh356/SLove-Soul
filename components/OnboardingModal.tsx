import React, { useState, useRef } from 'react';
import { UserProfile, AIGeneratorType, Prompt } from '../types';
import { Button } from './Button';
import { SparklesIcon, CameraIcon, ArrowLeftIcon, HeartIcon } from './IconComponents';
import { generateAIContent } from '../services/geminiService';

interface OnboardingModalProps {
  user: UserProfile;
  onComplete: (finalProfileData: Partial<UserProfile>) => void;
  onSkip: () => void;
}

const ProgressBar: React.FC<{ progress: number }> = ({ progress }) => (
    <div className="w-full bg-slate-200 rounded-full h-2.5">
        <div 
            className="bg-brand-primary h-2.5 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
        ></div>
    </div>
);

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, ...props }) => (
    <div>
        <label htmlFor={props.id} className="block text-sm font-semibold text-slate-700 mb-1">{label}</label>
        <input {...props} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent transition" />
    </div>
);

const ALL_PROMPT_QUESTIONS = [
  "The key to my heart is...",
  "I'm looking for someone who...",
  "My most controversial opinion is...",
  "A life goal of mine is...",
  "I get way too excited about...",
  "The best way to spend a Sunday is...",
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ user, onComplete, onSkip }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [profileData, setProfileData] = useState<Partial<UserProfile>>({
        name: user.name,
        age: user.age || undefined,
        city: '',
        profession: '',
        height: '',
        religion: '',
        profilePicture: user.profilePicture,
        bio: '',
        prompts: [],
    });
    const [aiKeywords, setAiKeywords] = useState('');
    const [isGeneratingBio, setIsGeneratingBio] = useState(false);
    const photoInputRef = useRef<HTMLInputElement>(null);

    const steps = ['Details', 'Photo', 'Bio', 'Prompts', 'Done!'];
    const totalSteps = steps.length;

    const handleNext = () => {
        if (currentStep < totalSteps - 1) {
            setCurrentStep(s => s + 1);
        } else {
            onComplete(profileData);
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(s => s - 1);
        }
    };
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: name === 'age' ? parseInt(value) || '' : value }));
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfileData(prev => ({ ...prev, profilePicture: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleGenerateBio = async () => {
        if (!aiKeywords.trim()) return;
        setIsGeneratingBio(true);
        try {
            const bio = await generateAIContent(AIGeneratorType.BIO, aiKeywords);
            setProfileData(p => ({...p, bio}));
        } catch (error) {
            console.error(error);
            alert("Could not generate bio. Please try again.");
        }
        setIsGeneratingBio(false);
    };

    const handlePromptChange = (question: string, answer: string) => {
        const existingIndex = profileData.prompts?.findIndex(p => p.question === question) ?? -1;
        
        let newPrompts = [...(profileData.prompts || [])];
        if (existingIndex > -1) {
            newPrompts[existingIndex] = { ...newPrompts[existingIndex], answer };
        } else {
             newPrompts.push({ id: Date.now() + Math.random(), question, answer });
        }
        
        setProfileData(p => ({
            ...p,
            prompts: newPrompts
        }));
    };
    
    const isStepValid = () => {
        switch (currentStep) {
            case 0: return !!profileData.name && !!profileData.age && profileData.age > 17 && !!profileData.city && !!profileData.profession;
            case 1: return profileData.profilePicture !== 'https://i.imgur.com/8soO3a2.png';
            case 2: return (profileData.bio?.length || 0) > 20;
            case 3: return (profileData.prompts?.filter(p => p.answer.trim() !== '').length || 0) >= 2;
            default: return true;
        }
    }

    const progress = (currentStep / (totalSteps - 1)) * 100;

    const stepsContent = [
        // Step 0: Welcome & Details
        <div key="details" className="space-y-4 animate-in fade-in duration-500">
            <h1 className="text-4xl font-bold font-serif text-brand-primary text-center">Welcome to SoulMate AI!</h1>
            <p className="text-slate-600 text-center">Let's create a profile that truly represents you. First, the basics.</p>
            <Input label="Your Name" id="name" name="name" value={profileData.name} onChange={handleChange} />
            <Input label="Your Age" id="age" name="age" type="number" value={profileData.age || ''} onChange={handleChange} />
            <Input label="City" id="city" name="city" value={profileData.city} onChange={handleChange} />
            <Input label="Profession" id="profession" name="profession" value={profileData.profession} onChange={handleChange} />
        </div>,
        // Step 1: Photo
        <div key="photo" className="text-center space-y-6 animate-in fade-in duration-500">
            <h2 className="text-3xl font-bold font-serif text-brand-primary">Add a Profile Photo</h2>
            <p className="text-slate-600">Choose a photo that clearly shows your face. You can add more later!</p>
            <div className="flex justify-center">
                <button onClick={() => photoInputRef.current?.click()} className="relative w-48 h-48 rounded-full group">
                    <img src={profileData.profilePicture} alt="Profile preview" className="w-full h-full object-cover rounded-full border-4 border-white shadow-lg" />
                    <div className="absolute inset-0 bg-black/50 rounded-full flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <CameraIcon className="w-10 h-10"/>
                        <span>Change Photo</span>
                    </div>
                </button>
                <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </div>
        </div>,
        // Step 2: Bio
        <div key="bio" className="space-y-4 animate-in fade-in duration-500">
            <h2 className="text-3xl font-bold font-serif text-brand-primary text-center mb-6">Write your Bio</h2>
            <textarea name="bio" value={profileData.bio} onChange={handleChange} placeholder="Tell us about yourself..." className="w-full h-32 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent transition" />
            <div className="p-4 bg-brand-primary/10 rounded-lg space-y-2">
                 <label htmlFor="ai-keywords" className="block text-sm font-semibold text-brand-primary mb-1 flex items-center gap-2"><SparklesIcon className="w-5 h-5"/> Stuck? Let AI help!</label>
                 <p className="text-xs text-slate-500">Enter a few keywords, and we'll generate a bio for you.</p>
                 <div className="flex gap-2">
                     <input id="ai-keywords" value={aiKeywords} onChange={(e) => setAiKeywords(e.target.value)} placeholder="e.g., foodie, loves dogs, tech" className="flex-grow p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent transition"/>
                     <Button onClick={handleGenerateBio} disabled={isGeneratingBio} variant="secondary">{isGeneratingBio ? 'Generating...' : 'Generate'}</Button>
                 </div>
            </div>
        </div>,
        // Step 3: Prompts
        <div key="prompts" className="space-y-4 animate-in fade-in duration-500">
            <h2 className="text-3xl font-bold font-serif text-brand-primary text-center mb-6">Show your personality</h2>
            <p className="text-center text-slate-600 -mt-4 mb-4">Answer at least two prompts.</p>
            {ALL_PROMPT_QUESTIONS.slice(0, 3).map(q => (
                <div key={q}>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">{q}</label>
                    <input
                        type="text"
                        value={profileData.prompts?.find(p => p.question === q)?.answer || ''}
                        onChange={(e) => handlePromptChange(q, e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent transition"
                    />
                </div>
            ))}
        </div>,
        // Step 4: Done
        <div key="done" className="text-center space-y-6 animate-in fade-in duration-500 flex flex-col items-center justify-center h-full">
            <HeartIcon className="w-24 h-24 text-brand-primary" />
            <h1 className="text-4xl font-bold font-serif text-brand-primary">You're all set!</h1>
            <p className="text-slate-600">Your profile is ready. Let's find you a meaningful connection.</p>
        </div>,
    ];

    return (
        <div className="fixed inset-0 bg-cream z-50 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-2xl">
                 <div className="mb-4">
                    <ProgressBar progress={progress} />
                 </div>
                <div className="bg-white rounded-2xl shadow-2xl p-8 min-h-[500px] flex flex-col">
                    <div className="flex-grow">
                        {stepsContent[currentStep]}
                    </div>
                    <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
                        <Button variant="ghost" onClick={handleBack} disabled={currentStep === 0}>
                            <ArrowLeftIcon className="w-5 h-5 mr-2" />
                            Back
                        </Button>
                        <button onClick={onSkip} className="text-sm text-slate-500 hover:underline">Skip for now</button>
                        <Button onClick={handleNext} disabled={!isStepValid()}>
                           {currentStep === steps.length - 1 ? "Start Matching!" : "Next"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};