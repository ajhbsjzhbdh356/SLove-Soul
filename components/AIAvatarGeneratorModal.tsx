
import React, { useState, useRef, useEffect } from 'react';
import { Button } from './Button';
import { SparklesIcon, CloseIcon, CameraIcon, ArrowPathIcon } from './IconComponents';
import { generateImageFromDesignBrief, glowUpPhoto } from '../services/geminiService';

interface AIAvatarGeneratorModalProps {
  onClose: () => void;
  onSave: (base64Image: string) => void;
}

type Mode = 'text' | 'image';

const StyleButton: React.FC<{ onClick: () => void, children: React.ReactNode }> = ({ onClick, children }) => (
    <button onClick={onClick} className="px-3 py-1.5 text-sm bg-rose-gold/10 text-rose-gold rounded-full hover:bg-rose-gold/20 transition-colors">
        {children}
    </button>
);

const ImageSkeleton: React.FC = () => (
    <div className="w-full aspect-square bg-slate-200 rounded-lg animate-pulse flex flex-col items-center justify-center">
        <SparklesIcon className="w-16 h-16 text-rose-gold/50" />
        <p className="mt-4 text-lg font-semibold text-deep-teal/60">AI is painting your portrait...</p>
    </div>
);

const fileToBase64 = (file: File): Promise<{ base64: string, mimeType: string }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64 = (reader.result as string)?.split(',')[1];
            if (base64) {
                resolve({ base64, mimeType: file.type });
            } else {
                reject(new Error("Failed to convert file to base64"));
            }
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

export const AIAvatarGeneratorModal: React.FC<AIAvatarGeneratorModalProps> = ({ onClose, onSave }) => {
    const [mode, setMode] = useState<Mode>('text');
    const [prompt, setPrompt] = useState('Photorealistic portrait of a person smiling, high quality, studio lighting');
    const [stylePrompt, setStylePrompt] = useState('Pixar character');
    
    const [uploadedImage, setUploadedImage] = useState<{ file: File; previewUrl: string } | null>(null);
    const uploadedImageBase64 = useRef<{ base64: string; mimeType: string } | null>(null);

    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Cleanup object URL
    useEffect(() => {
        return () => {
            if (uploadedImage) {
                URL.revokeObjectURL(uploadedImage.previewUrl);
            }
        };
    }, [uploadedImage]);
    
    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        try {
            let base64Bytes: string;
            if (mode === 'text') {
                if (!prompt.trim()) {
                    setError("Please enter a prompt.");
                    setIsLoading(false);
                    return;
                }
                base64Bytes = await generateImageFromDesignBrief(prompt);
            } else { // mode === 'image'
                if (!uploadedImageBase64.current || !stylePrompt.trim()) {
                    setError("Please upload an image and enter a style prompt.");
                    setIsLoading(false);
                    return;
                }
                base64Bytes = await glowUpPhoto(uploadedImageBase64.current.base64, uploadedImageBase64.current.mimeType);
            }
            setGeneratedImage(base64Bytes);
        } catch (err: any) {
            setError(err.message || "An error occurred while generating your avatar. Please try again.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = () => {
        if (generatedImage) {
            onSave(generatedImage);
            onClose();
        }
    };
    
    const handleAddStyle = (style: string) => {
        if (mode === 'text') {
            setPrompt(p => p.trim() ? `${p.trim()}, ${style}` : style);
        } else {
            setStylePrompt(p => p.trim() ? `${p.trim()}, ${style}` : style);
        }
    };
    
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (uploadedImage) {
                URL.revokeObjectURL(uploadedImage.previewUrl);
            }
            try {
                const { base64, mimeType } = await fileToBase64(file);
                uploadedImageBase64.current = { base64, mimeType };
                setUploadedImage({ file, previewUrl: URL.createObjectURL(file) });
                setError(null);
            } catch (err) {
                console.error(err);
                setError("Could not read the uploaded image. Please try another one.");
            }
        }
    };

    const TabButton: React.FC<{ onClick: () => void; isActive: boolean; children: React.ReactNode }> = ({ onClick, isActive, children }) => (
        <button
            onClick={onClick}
            className={`flex-1 py-3 font-semibold text-center transition-colors duration-200 border-b-2 ${
                isActive ? 'border-rose-gold text-rose-gold' : 'border-transparent text-slate-500 hover:text-deep-teal'
            }`}
        >
            {children}
        </button>
    );

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-6 border-b border-slate-200">
                    <h2 className="text-2xl font-bold font-serif text-deep-teal">AI Avatar Generator</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800">
                        <CloseIcon />
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                    {/* Left Column: Controls */}
                    <div className="flex flex-col">
                        <div className="border-b border-slate-200 flex">
                            <TabButton isActive={mode === 'text'} onClick={() => setMode('text')}>Generate from Text</TabButton>
                            <TabButton isActive={mode === 'image'} onClick={() => setMode('image')}>Generate from Photo</TabButton>
                        </div>
                        
                        <div className="pt-4 space-y-4 flex-grow flex flex-col">
                            {mode === 'text' ? (
                                <>
                                    <p className="text-slate-600">Describe the avatar you want to create. Be as specific as you like!</p>
                                    <textarea
                                        value={prompt}
                                        onChange={(e) => setPrompt(e.target.value)}
                                        placeholder="e.g., A friendly cartoon astronaut in a colorful galaxy"
                                        className="w-full flex-grow p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-gold focus:border-transparent transition"
                                    />
                                </>
                            ) : (
                                <>
                                    <p className="text-slate-600">Upload a photo and describe the style you want.</p>
                                    <div
                                        className="w-full h-40 border-2 border-dashed border-dusty-rose rounded-lg flex flex-col items-center justify-center text-center bg-cream/30 cursor-pointer hover:bg-cream/60 transition-colors"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        {uploadedImage ? (
                                            <img src={uploadedImage.previewUrl} alt="Upload preview" className="w-full h-full object-contain p-2" />
                                        ) : (
                                            <>
                                                <CameraIcon className="w-10 h-10 mx-auto text-rose-gold" />
                                                <p className="mt-2 font-semibold text-deep-teal">Upload a photo</p>
                                                <p className="text-xs text-slate-500">Click to select a file</p>
                                            </>
                                        )}
                                    </div>
                                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                                    
                                    <textarea
                                        value={stylePrompt}
                                        onChange={(e) => setStylePrompt(e.target.value)}
                                        placeholder="e.g., Pixar character, watercolor painting..."
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-gold focus:border-transparent transition"
                                        rows={3}
                                    />
                                </>
                            )}

                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-slate-500">Add a style:</span>
                                <StyleButton onClick={() => handleAddStyle('photorealistic')}>Photorealistic</StyleButton>
                                <StyleButton onClick={() => handleAddStyle('cinematic lighting')}>Cinematic</StyleButton>
                                <StyleButton onClick={() => handleAddStyle('impressionist painting')}>Impressionist</StyleButton>
                                <StyleButton onClick={() => handleAddStyle('anime style')}>Anime</StyleButton>
                                <StyleButton onClick={() => handleAddStyle('Pixar character')}>Pixar</StyleButton>
                            </div>
                        </div>
                        
                         <div className="mt-auto pt-4 text-center">
                            <Button
                                onClick={handleGenerate}
                                disabled={isLoading || (mode === 'text' && !prompt.trim()) || (mode === 'image' && (!uploadedImage || !stylePrompt.trim()))}
                                leftIcon={<SparklesIcon className="w-5 h-5"/>}
                                className="w-full"
                            >
                                {isLoading ? 'Generating...' : (generatedImage ? 'Generate Again' : 'Generate with AI')}
                            </Button>
                        </div>
                    </div>
                    {/* Right Column: Image Display */}
                    <div className="flex items-center justify-center">
                        {isLoading ? (
                            <ImageSkeleton />
                        ) : error ? (
                             <div className="w-full aspect-square bg-red-50 border border-red-200 text-red-700 rounded-lg flex flex-col items-center justify-center p-4">
                                <h4 className="font-bold">Generation Failed</h4>
                                <p className="text-sm text-center mt-2">{error}</p>
                                <Button variant="secondary" className="!text-red-700 !border-red-500 mt-4" leftIcon={<ArrowPathIcon />} onClick={handleGenerate}>Try Again</Button>
                            </div>
                        ) : generatedImage ? (
                            <img
                                src={`data:image/jpeg;base64,${generatedImage}`}
                                alt="AI Generated Avatar"
                                className="w-full aspect-square object-contain rounded-lg shadow-md bg-slate-100"
                            />
                        ) : (
                             <div className="w-full aspect-square bg-slate-50 border border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center p-4">
                                <p className="text-slate-500">Your generated avatar will appear here.</p>
                             </div>
                        )}
                    </div>
                </div>

                <div className="p-6 mt-auto border-t border-slate-200 flex justify-end gap-4">
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSave} disabled={!generatedImage}>
                        Use This Avatar
                    </Button>
                </div>
            </div>
        </div>
    );
};
