import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
cloudinary.config({
	cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
	api_key: process.env.CLOUDINARY_API_KEY!,
	api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export interface UploadResult {
	public_id: string;
	secure_url: string;
	format: string;
	width: number;
	height: number;
	bytes: number;
}

export const uploadToCloudinary = async (
	file: File | Blob,
	folder: string = "chat-media",
	resourceType: "image" | "video" | "auto" = "auto"
): Promise<UploadResult> => {
	return new Promise((resolve, reject) => {
		const uploadStream = cloudinary.uploader.upload_stream(
			{
				folder,
				resource_type: resourceType,
				transformation:
					resourceType === "image"
						? [{ width: 800, height: 800, crop: "limit" }, { quality: "auto" }]
						: undefined,
			},
			(error, result) => {
				if (error) {
					console.error("Cloudinary upload error:", error);
					reject(new Error("Failed to upload media"));
				} else if (result) {
					resolve(result as UploadResult);
				} else {
					reject(new Error("Upload failed with no result"));
				}
			}
		);

		// Convert file/blob to stream
		const reader = new FileReader();
		reader.onload = () => {
			const arrayBuffer = reader.result as ArrayBuffer;
			const buffer = Buffer.from(arrayBuffer);
			uploadStream.write(buffer);
			uploadStream.end();
		};
		reader.onerror = () => reject(new Error("Failed to read file"));
		reader.readAsArrayBuffer(file);
	});
};

export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
	try {
		await cloudinary.uploader.destroy(publicId);
	} catch (error) {
		console.error("Cloudinary delete error:", error);
		throw new Error("Failed to delete media");
	}
};

export const getCloudinaryUrl = (
	publicId: string,
	options?: {
		width?: number;
		height?: number;
		quality?: string | number;
		format?: string;
	}
): string => {
	let transformation = "";

	if (options) {
		const params = [];
		if (options.width) params.push(`w_${options.width}`);
		if (options.height) params.push(`h_${options.height}`);
		if (options.quality) params.push(`q_${options.quality}`);
		if (options.format) params.push(`f_${options.format}`);

		if (params.length > 0) {
			transformation = params.join(",") + "/";
		}
	}

	return `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/${transformation}${publicId}`;
};
