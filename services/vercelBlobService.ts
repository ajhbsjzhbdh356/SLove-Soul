import { upload } from '@vercel/blob/client';

export interface UploadResult {
	public_id: string;
	secure_url: string;
	url: string;
	format: string;
	width: number;
	height: number;
}

export const uploadToVercelBlob = async (
	file: File,
	resourceType: "image" | "video" = "image"
): Promise<UploadResult> => {
	try {
	    const newBlob = await upload(file.name, file, {
	      access: 'public',
	      handleUploadUrl: '/api/upload',
	    });

		return {
			public_id: newBlob.pathname,
			secure_url: newBlob.url,
			url: newBlob.url,
			format: newBlob.contentType.split('/')[1] || 'unknown',
			width: 0,
			height: 0,
		};
	} catch (error) {
		console.error("Error uploading to Vercel Blob:", error);
		throw new Error("Failed to upload media to Vercel Blob. Please try again.");
	}
};

export const deleteFromVercelBlob = async (url: string): Promise<void> => {
	try {
		const response = await fetch('/api/delete', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ url }),
		});

		if (!response.ok) {
			console.warn('Failed to delete from Vercel Blob:', response.statusText);
		}
	} catch (error) {
		console.warn('Error deleting from Vercel Blob:', error);
	}
};

export const getVercelBlobUrl = (publicId: string): string => {
	return `https://blob.vercel-storage.com/${publicId}`;
};
