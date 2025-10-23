const IMGUR_CLIENT_ID = "a1e5f67d45c1234"; // Replace with your actual Imgur Client ID

export interface UploadResult {
	public_id: string;
	secure_url: string;
	url: string;
	format: string;
	width: number;
	height: number;
}

export const uploadToImgur = async (
	file: File,
	resourceType: "image" | "video" = "image"
): Promise<UploadResult> => {
	if (!IMGUR_CLIENT_ID) {
		throw new Error("Imgur Client ID not configured");
	}

	const formData = new FormData();
	formData.append("image", file);
	formData.append("type", "file");

	try {
		const response = await fetch("https://api.imgur.com/3/upload", {
			method: "POST",
			headers: {
				Authorization: `Client-ID ${IMGUR_CLIENT_ID}`,
			},
			body: formData,
		});

		if (!response.ok) {
			const errorData = await response.json();
			throw new Error(
				`Imgur upload failed: ${errorData.data?.error || response.statusText}`
			);
		}

		const data = await response.json();

		if (!data.success) {
			throw new Error(
				`Imgur upload failed: ${data.data?.error || "Unknown error"}`
			);
		}

		return {
			public_id: data.data.id,
			secure_url: data.data.link,
			url: data.data.link,
			format: data.data.type?.split("/")[1] || "unknown",
			width: data.data.width || 0,
			height: data.data.height || 0,
		};
	} catch (error) {
		console.error("Error uploading to Imgur:", error);
		throw new Error("Failed to upload media to Imgur. Please try again.");
	}
};

export const deleteFromImgur = async (publicId: string): Promise<void> => {
	// Imgur doesn't provide a direct delete API for anonymous uploads
	// Images are public and can be deleted manually from the Imgur account
	console.warn(
		"Imgur delete not implemented - images must be deleted manually"
	);
};

export const getImgurUrl = (publicId: string): string => {
	return `https://i.imgur.com/${publicId}.jpg`;
};
