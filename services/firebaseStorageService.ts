import {
	ref,
	uploadBytes,
	getDownloadURL,
	deleteObject,
} from "firebase/storage";
import { storage } from "../firebaseConfig";

export interface UploadResult {
	public_id: string;
	secure_url: string;
	format: string;
	width?: number;
	height?: number;
	bytes: number;
}

export const uploadToFirebaseStorage = async (
	file: File | Blob,
	folder: string = "chat-media",
	resourceType: "image" | "video" | "auto" = "auto"
): Promise<UploadResult> => {
	try {
		// Generate a unique filename
		const timestamp = Date.now();
		const randomId = Math.random().toString(36).substring(2, 15);
		const fileExtension =
			file instanceof File ? file.name.split(".").pop() : "blob";
		const fileName = `${timestamp}_${randomId}.${fileExtension}`;

		// Create storage reference
		const storageRef = ref(storage, `${folder}/${fileName}`);

		// Upload file
		const snapshot = await uploadBytes(storageRef, file);

		// Get download URL
		const downloadURL = await getDownloadURL(snapshot.ref);

		// Return result in similar format to Cloudinary
		const result: UploadResult = {
			public_id: snapshot.ref.fullPath,
			secure_url: downloadURL,
			format: fileExtension || "unknown",
			bytes: snapshot.metadata.size,
		};

		// For images, try to get dimensions (this is a simplified approach)
		if (resourceType === "image" && file instanceof File) {
			const img = new Image();
			const imageUrl = URL.createObjectURL(file);
			img.src = imageUrl;

			await new Promise((resolve) => {
				img.onload = () => {
					result.width = img.width;
					result.height = img.height;
					URL.revokeObjectURL(imageUrl);
					resolve(void 0);
				};
			});
		}

		return result;
	} catch (error) {
		console.error("Firebase Storage upload error:", error);
		throw new Error("Failed to upload media");
	}
};

export const deleteFromFirebaseStorage = async (
	publicId: string
): Promise<void> => {
	try {
		const storageRef = ref(storage, publicId);
		await deleteObject(storageRef);
	} catch (error) {
		console.error("Firebase Storage delete error:", error);
		throw new Error("Failed to delete media");
	}
};

export const getFirebaseStorageUrl = (publicId: string): Promise<string> => {
	const storageRef = ref(storage, publicId);
	return getDownloadURL(storageRef);
};
