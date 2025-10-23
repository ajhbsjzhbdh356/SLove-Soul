import React, { useState, useCallback, useRef } from 'react';
import { UserProfile } from '../types';
import { useCamera } from '../hooks/useCamera';
import { verifyUserProfile, urlToBase64 } from '../services/geminiService';
import { Button } from './Button';
import { CloseIcon, CameraIcon, SparklesIcon, CheckCircleIcon, ArrowPathIcon, ExclamationTriangleIcon, ShieldCheckIcon } from './IconComponents';

interface ProfileVerificationModalProps {
    user: UserProfile;
    onClose: () => void;
    onSuccess: () => void;
}

type Step = 'initial' | 'capture' | 'preview' | 'verifying' | 'success' | 'failure';

export const ProfileVerificationModal: React.FC<ProfileVerificationModalProps> = ({ user, onClose, onSuccess }) => {
    const [step, setStep] = useState<Step>('initial');
    const [selfie, setSelfie] = useState<{ base64: string; mimeType: string; dataUrl: string } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const { stream, error: cameraError, getStream, stopStream, videoCallbackRef, captureFrame } = useCamera();
    
    const handleStart = async () => {
        setError(null);
        await getStream();
        setStep('capture');
    };

    const handleCapture = () => {
        const frame = captureFrame();
        if (frame) {
            setSelfie(frame);
            setStep('preview');
            stopStream();
        } else {
            setError("Could not capture photo. Please try again.");
        }
    };

    const handleRetake = () => {
        setSelfie(null);
        handleStart();
    };

    const handleVerify = async () => {
        if (!selfie) return;
        setStep('verifying');
        setError(null);
        try {
            const profilePhotos = await Promise.all(
                [user.profilePicture, ...user.photos.map(p => p.url)].slice(0, 3).map(url => urlToBase64(url))
            );
            const result = await verifyUserProfile(profilePhotos, selfie);
            if (result.isMatch) {
                setStep('success');
            } else {
                setError(result.reason || "AI could not confirm a match. Please try taking a clearer selfie in good lighting.");
                setStep('failure');
            }
        } catch (err: any) {
            setError(err.message || "An unexpected error occurred during verification.");
            setStep('failure');
        }
    };
    
    const renderContent = () => {
        switch(step) {
            case 'initial':
                return (
                    <div className="text-center p-8">
                        <ShieldCheckIcon className="w-16 h-16 mx-auto text-blue-500" />
                        <h3 className="text-2xl font-bold font-serif text-deep-teal mt-4">Get Verified</h3>
                        <p className="text-slate-600 mt-2 max-w-sm mx-auto">Verify your profile by taking a quick selfie. Our AI will compare it to your profile photos to confirm it's you.</p>
                        <ul className="text-sm text-slate-500 mt-4 space-y-1 text-left max-w-xs mx-auto">
                            <li>✓ Look straight at the camera.</li>
                            <li>✓ Use good, even lighting.</li>
                            <li>✓ Remove hats or sunglasses.</li>
                        </ul>
                        <Button onClick={handleStart} leftIcon={<CameraIcon />} className="mt-6">Enable Camera</Button>
                    </div>
                );
            case 'capture':
                 return (
                    <div className="text-center p-4">
                        <h3 className="text-xl font-bold font-serif text-deep-teal mb-4">Center Your Face</h3>
                        <div className="relative w-full max-w-md mx-auto aspect-square rounded-full overflow-hidden border-4 border-white shadow-lg bg-black">
                            {cameraError ? (
                                <div className="w-full h-full flex items-center justify-center text-white p-4">{cameraError}</div>
                            ) : (
                                <video ref={videoCallbackRef} autoPlay playsInline muted className="w-full h-full object-cover transform -scale-x-100" />
                            )}
                        </div>
                        <Button onClick={handleCapture} className="mt-6 !rounded-full !w-20 !h-20" disabled={!!cameraError}>
                            <CameraIcon className="w-10 h-10"/>
                        </Button>
                    </div>
                 );
            case 'preview':
                return (
                    <div className="p-6 text-center">
                        <h3 className="text-xl font-bold font-serif text-deep-teal mb-4">Does this look right?</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="font-semibold text-sm text-slate-500 mb-1">Your Selfie</p>
                                <img src={selfie?.dataUrl} alt="Selfie preview" className="w-full aspect-square object-cover rounded-lg shadow-md" />
                            </div>
                            <div>
                                <p className="font-semibold text-sm text-slate-500 mb-1">Profile Photo</p>
                                <img src={user.profilePicture} alt="Profile photo" className="w-full aspect-square object-cover rounded-lg shadow-md" />
                            </div>
                        </div>
                        <div className="flex justify-center gap-4 mt-6">
                            <Button variant="secondary" onClick={handleRetake}>Retake</Button>
                            <Button onClick={handleVerify}>Verify Me</Button>
                        </div>
                    </div>
                );
            case 'verifying':
                return (
                    <div className="flex flex-col items-center justify-center text-center p-8 min-h-[400px]">
                        <SparklesIcon className="w-16 h-16 text-rose-gold animate-pulse" />
                        <p className="mt-4 text-xl font-semibold text-deep-teal">AI is verifying your identity...</p>
                        <p className="text-slate-500">This might take a moment.</p>
                    </div>
                );
             case 'success':
                return (
                     <div className="flex flex-col items-center justify-center text-center p-8 min-h-[400px]">
                        <CheckCircleIcon className="w-16 h-16 text-green-500" />
                        <h3 className="text-2xl font-bold font-serif text-deep-teal mt-4">You're Verified!</h3>
                        <p className="text-slate-600 mt-2">The verified badge will now appear on your profile.</p>
                        <Button onClick={onSuccess} className="mt-6">Awesome!</Button>
                    </div>
                );
            case 'failure':
                return (
                    <div className="flex flex-col items-center justify-center text-center p-8 min-h-[400px]">
                        <ExclamationTriangleIcon className="w-16 h-16 text-yellow-500" />
                        <h3 className="text-2xl font-bold font-serif text-deep-teal mt-4">Verification Failed</h3>
                        <p className="text-slate-600 mt-2 max-w-sm mx-auto">{error}</p>
                        <Button onClick={handleRetake} leftIcon={<ArrowPathIcon />} className="mt-6">Try Again</Button>
                    </div>
                );
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
                <div className="flex justify-end p-4">
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800"><CloseIcon /></button>
                </div>
                <div className="overflow-y-auto">
                    {renderContent()}
                </div>
            </div>
        </div>
    )
};