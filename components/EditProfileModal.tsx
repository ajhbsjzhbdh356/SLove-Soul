import React, { useState } from 'react';
import { UserProfile, AIGeneratorType } from '../types';
import { Button } from './Button';
import { CloseIcon, SparklesIcon } from './IconComponents';
import { generatePartnerPreferences } from '../services/geminiService';
import { AIGeneratorModal } from './AIGeneratorModal';

interface EditProfileModalProps {
  profile: UserProfile;
  section: 'basic' | 'bioStory' | 'preferences';
  onClose: () => void;
  onSave: (updates: Partial<UserProfile>) => void;
}

const Label: React.FC<{ htmlFor: string; children: React.ReactNode }> = ({ htmlFor, children }) => (
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-700 mb-1">{children}</label>
);

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input {...props} className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-gold focus:border-transparent transition" />
);

const TabButton: React.FC<{ isActive: boolean; onClick: () => void; children: React.ReactNode }> = ({ isActive, onClick, children }) => (
    <button
        type="button"
        onClick={onClick}
        className={`flex-1 py-3 font-semibold text-center transition-colors duration-200 border-b-2 ${
            isActive ? 'border-rose-gold text-rose-gold' : 'border-transparent text-slate-500 hover:text-deep-teal'
        }`}
    >
        {children}
    </button>
);


export const EditProfileModal: React.FC<EditProfileModalProps> = ({ profile, section, onClose, onSave }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(section);

  const [formData, setFormData] = useState({
      name: profile.name,
      age: profile.age,
      height: profile.height,
      city: profile.city,
      profession: profile.profession,
      religion: profile.religion,
      bio: profile.bio,
      story: profile.story,
      partnerPreferences: { ...profile.partnerPreferences },
  });

  const [aiModalState, setAiModalState] = useState<{
    isOpen: boolean;
    type: AIGeneratorType | null;
  }>({ isOpen: false, type: null });


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
        ...prev,
        [name]: name === 'age' ? parseInt(value) || 0 : value
    }));
  };
  
  const handlePreferencesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
        ...prev,
        partnerPreferences: {
            ...prev.partnerPreferences,
            [name]: value,
        }
    }));
  };
  
  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  const handleSuggestPreferences = async () => {
    setIsLoading(true);
    try {
        const suggestions = await generatePartnerPreferences(profile);
        setFormData(prev => ({ ...prev, partnerPreferences: suggestions }));
    } catch (error) {
        console.error("Could not suggest preferences", error);
        alert("Sorry, the AI couldn't generate suggestions right now. Please try again later.");
    } finally {
        setIsLoading(false);
    }
  };

  const openAIGenerator = (type: AIGeneratorType) => {
      setAiModalState({ isOpen: true, type });
  };

  const handleAISave = (content: string) => {
    if (aiModalState.type === AIGeneratorType.BIO) {
        setFormData(prev => ({ ...prev, bio: content }));
    } else if (aiModalState.type === AIGeneratorType.STORY) {
        setFormData(prev => ({ ...prev, story: content }));
    }
  };

  return (
    <>
      {aiModalState.isOpen && aiModalState.type && (
          <AIGeneratorModal
            type={aiModalState.type}
            onClose={() => setAiModalState({ isOpen: false, type: null })}
            onSave={handleAISave}
            title={aiModalState.type === 'BIO' ? 'AI Bio Writer' : 'AI Story Writer'}
            description={aiModalState.type === 'BIO' ? 'Enter keywords, and let AI write a bio for you.' : 'Share some notes, and our AI will craft a compelling story.'}
            placeholder={aiModalState.type === 'BIO' ? 'e.g., foodie, loves dogs, software engineer' : 'e.g., Grew up in a small town, values family...'}
          />
      )}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
          <div className="flex justify-between items-center p-6 border-b border-slate-200">
            <h2 className="text-2xl font-bold font-serif text-deep-teal">Edit Profile</h2>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-800">
              <CloseIcon />
            </button>
          </div>

          <div className="border-b border-slate-200 flex">
              <TabButton isActive={activeTab === 'basic'} onClick={() => setActiveTab('basic')}>Basic Info</TabButton>
              <TabButton isActive={activeTab === 'bioStory'} onClick={() => setActiveTab('bioStory')}>Bio & Story</TabButton>
              <TabButton isActive={activeTab === 'preferences'} onClick={() => setActiveTab('preferences')}>Preferences</TabButton>
          </div>

          <div className="p-6 overflow-y-auto no-scrollbar space-y-4">
              {activeTab === 'basic' && (
                  <>
                      <div>
                          <Label htmlFor="name">Name</Label>
                          <Input type="text" id="name" name="name" value={formData.name} onChange={handleChange} />
                      </div>
                      <div>
                          <Label htmlFor="age">Age</Label>
                          <Input type="number" id="age" name="age" value={formData.age} onChange={handleChange} />
                      </div>
                      <div>
                          <Label htmlFor="height">Height</Label>
                          <Input type="text" id="height" name="height" value={formData.height} onChange={handleChange} />
                      </div>
                      <div>
                          <Label htmlFor="city">City</Label>
                          <Input type="text" id="city" name="city" value={formData.city} onChange={handleChange} />
                      </div>
                      <div>
                          <Label htmlFor="profession">Profession</Label>
                          <Input type="text" id="profession" name="profession" value={formData.profession} onChange={handleChange} />
                      </div>
                      <div>
                          <Label htmlFor="religion">Religion</Label>
                          <Input type="text" id="religion" name="religion" value={formData.religion} onChange={handleChange} />
                      </div>
                  </>
              )}
              {activeTab === 'bioStory' && (
                  <>
                      <div>
                          <div className="flex justify-between items-center mb-1">
                            <Label htmlFor="bio">Your Bio</Label>
                            <Button variant="ghost" onClick={() => openAIGenerator(AIGeneratorType.BIO)} leftIcon={<SparklesIcon className="w-4 h-4" />} className="!text-xs !py-1 !px-2">Generate with AI</Button>
                          </div>
                          <textarea id="bio" name="bio" value={formData.bio} onChange={handleChange} rows={4} className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-gold focus:border-transparent transition" />
                      </div>
                       <div>
                          <div className="flex justify-between items-center mb-1">
                            <Label htmlFor="story">Your Story</Label>
                            <Button variant="ghost" onClick={() => openAIGenerator(AIGeneratorType.STORY)} leftIcon={<SparklesIcon className="w-4 h-4" />} className="!text-xs !py-1 !px-2">Generate with AI</Button>
                          </div>
                          <textarea id="story" name="story" value={formData.story} onChange={handleChange} rows={8} className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-gold focus:border-transparent transition" />
                      </div>
                  </>
              )}
              {activeTab === 'preferences' && (
                  <fieldset disabled={isLoading}>
                      <div className="text-center mb-4 border-b border-slate-200 pb-4">
                          <p className="text-sm text-slate-600 mb-3">Not sure what you're looking for? Let our AI suggest preferences based on your profile.</p>
                          <Button
                              variant="secondary"
                              onClick={handleSuggestPreferences}
                              disabled={isLoading}
                              leftIcon={<SparklesIcon className="w-5 h-5" />}
                          >
                              {isLoading ? 'Thinking...' : 'Suggest with AI'}
                          </Button>
                      </div>
                      <div>
                          <Label htmlFor="ageRange">Age Range</Label>
                          <Input type="text" id="ageRange" name="ageRange" value={formData.partnerPreferences.ageRange} onChange={handlePreferencesChange} placeholder="e.g., 28-35"/>
                      </div>
                      <div>
                          <Label htmlFor="religion">Religion</Label>
                          <Input type="text" id="religion" name="religion" value={formData.partnerPreferences.religion} onChange={handlePreferencesChange} placeholder="e.g., Hindu, Any" />
                      </div>
                       <div>
                          <Label htmlFor="profession">Profession</Label>
                          <Input type="text" id="profession" name="profession" value={formData.partnerPreferences.profession} onChange={handlePreferencesChange} placeholder="e.g., Doctor, Engineer" />
                      </div>
                  </fieldset>
              )}
          </div>

          <div className="p-6 mt-auto border-t border-slate-200 flex justify-end gap-4">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave} disabled={isLoading}>Save Changes</Button>
          </div>
        </div>
      </div>
    </>
  );
};
