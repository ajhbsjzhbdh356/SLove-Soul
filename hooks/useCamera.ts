import { useState, useEffect, useCallback, useRef } from 'react';

export const useCamera = () => {
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);

    const getStream = useCallback(async () => {
        if (stream) return; // Don't get a new stream if one exists
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            setStream(mediaStream);
            setError(null);
        } catch (err) {
            console.error("Error accessing camera/mic:", err);
            if (err instanceof DOMException) {
                if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
                    setError("Camera/Mic permission denied. Please enable access in browser settings.");
                } else {
                    setError(`Error accessing media devices: ${err.message}`);
                }
            } else {
                 setError("An unknown error occurred while accessing media devices.");
            }
        }
    }, [stream]);

    const stopStream = useCallback(() => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    }, [stream]);

    const videoCallbackRef = useCallback((node: HTMLVideoElement | null) => {
        videoRef.current = node;
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);
    
    const captureFrame = useCallback((): { base64: string, mimeType: string, dataUrl: string } | null => {
        if (videoRef.current && stream) {
            const video = videoRef.current;
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                // Flip the image back to normal from its mirrored state for the selfie
                ctx.translate(canvas.width, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg');
                const base64 = dataUrl.split(',')[1];
                return { base64, mimeType: 'image/jpeg', dataUrl };
            }
        }
        return null;
    }, [stream]);

    // Cleanup effect to ensure the stream is stopped when the component using the hook unmounts.
    useEffect(() => {
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [stream]);
    
    return { stream, error, getStream, stopStream, videoCallbackRef, captureFrame };
};