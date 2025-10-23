import {
	GoogleGenAI,
	GenerateContentResponse,
	Type,
	GeneratedImage,
	Modality,
} from "@google/genai";
import {
	AIGeneratorType,
	UserProfile,
	CompatibilityReport,
	AIProfileReview,
	Message,
	DateIdea,
	ConversationTopic,
	ChatAnalysis,
	QuizResult,
	DailyBriefing,
	WebSource,
	PostDateAnalysis,
	AIPhotoAnalysisReport,
	SafetyAnalysisReport,
	TrustAndSafetyReport,
	LiveCoachingTip,
	AIFilterCriteria,
	ProactiveDateSuggestion,
	PracticeScenario,
	ConversationPracticeReport,
	PersonalizedDateIdea,
	Conversation,
	BlindDateRevealReport,
	VibeCheckReport,
	TwoTruthsGame,
	FirstMessageAuditReport,
	ConnectionCrest,
	FutureScenario,
	FutureScenarioReport,
	SharedMemory,
	MatchExplanation,
	ConnectionNudge,
	RelationshipNorthStarReport,
	DatingPatternReport,
	GiftIdea,
	WeeklyGoal,
	ConversationVibe,
	ProfileGlowUpSuggestion,
	DateBucketListItem,
	SharedValue,
	CoupleQuizQuestion,
	CoupleQuiz,
	DatePlan,
	DateVenue,
	JournalEntry,
	JournalAnalysisReport,
	VideoCallReport,
	WhatIfScenario,
	WhatIfVibe,
	RPSChoice,
	RPSResult,
	CoupleJournalPrompt,
	GuessTheVibeScenario,
	VibeWeaverStorySegment,
	VibeWeaverReport,
	PeaceKeeperReport,
	CoupleGoal,
	FakeProfile,
	WouldYouRatherQuestion,
	WouldYouRatherReport,
	AITwoTruthsLie,
	GuessThePromptScenario,
	PeaceKeeperScenario,
	PeaceKeeperAnalysis,
} from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY!, apiVersion: "v1beta" });
const model = "gemini-1.5-flash";

// Helper for robust API calls with exponential backoff
async function callGeminiWithRetries<T>(
	apiCall: () => Promise<T>,
	retries = 2,
	delayMs = 500
): Promise<T> {
	try {
		return await apiCall();
	} catch (error) {
		if (retries > 0) {
			console.warn(
				`API call failed, retrying in ${delayMs}ms... (${retries} retries left)`
			);
			await new Promise((res) => setTimeout(res, delayMs));
			return callGeminiWithRetries(apiCall, retries - 1, delayMs * 2);
		} else {
			console.error("API call failed after multiple retries:", error);
			throw error;
		}
	}
}

const getPrompt = (type: AIGeneratorType, keywords: string): string => {
	switch (type) {
		case AIGeneratorType.BIO:
			return `Based on these keywords: "${keywords}", write a warm, engaging, and slightly humorous matrimonial profile bio of about 100 words. Make the person sound approachable, genuine, and confident. Do not use hashtags.`;
		case AIGeneratorType.STORY:
			return `Based on these notes: "${keywords}", write a compelling and heartfelt "My Story" section for a matrimonial profile. Weave the details into a smooth narrative of about 250-300 words that is optimistic and highlights their best qualities, values, and aspirations. Start the story in an engaging way.`;
		case AIGeneratorType.CAPTION:
			return `Based on this description of a photo: "${keywords}", generate 3 short, positive, and charming captions for a matrimonial profile picture. Keep each caption under 15 words. Separate them with a newline.`;
		default:
			return keywords;
	}
};

export const generateAIContent = async (
	type: AIGeneratorType,
	keywords: string
): Promise<string> => {
	try {
		const prompt = getPrompt(type, keywords);
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					temperature: 0.7,
					topP: 1,
					topK: 32,
				},
			})
		);

		return response.text;
	} catch (error) {
		console.error("Error generating AI content:", error);
		throw new Error(
			"The AI assistant could not generate content. Please try again later."
		);
	}
};

export const generateContentFromAudio = async (
	type: AIGeneratorType,
	audioBase64: string,
	mimeType: string
): Promise<string> => {
	try {
		const audioPart = {
			inlineData: {
				data: audioBase64,
				mimeType,
			},
		};

		const textPrompt = `The following audio contains a person describing themselves for their matrimonial profile. First, transcribe the audio. Then, based on the transcription, write a compelling and warm profile ${type.toLowerCase()} for them.
        For a BIO, it should be about 100 words. For a STORY, it should be a narrative of 250-300 words.
        The tone should be genuine, confident, and approachable.`;

		const textPart = {
			text: textPrompt,
		};

		const response: GenerateContentResponse =
			await callGeminiWithRetries<GenerateContentResponse>(() =>
				ai.models.generateContent({
					model,
					contents: { parts: [audioPart, textPart] },
					config: {
						temperature: 0.7,
						topP: 1,
						topK: 32,
					},
				})
			);

		return response.text;
	} catch (error) {
		console.error("Error generating AI content from audio:", error);
		throw new Error(
			"The AI assistant could not process the audio. Please try again later."
		);
	}
};

const fileToGenerativePart = (base64: string, mimeType: string) => {
	return {
		inlineData: {
			data: base64,
			mimeType,
		},
	};
};

export const urlToBase64 = async (
	url: string
): Promise<{ base64: string; mimeType: string }> => {
	const response = await fetch(url);
	const blob = await response.blob();
	const mimeType = blob.type;
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onloadend = () => {
			const base64 = (reader.result as string)?.split(",")[1];
			if (base64) {
				resolve({ base64, mimeType });
			} else {
				reject(new Error("Failed to convert image to base64"));
			}
		};
		reader.onerror = reject;
		reader.readAsDataURL(blob);
	});
};

export const verifyUserProfile = async (
	profilePhotos: { base64: string; mimeType: string }[],
	selfie: { base64: string; mimeType: string }
): Promise<{ isMatch: boolean; reason: string }> => {
	try {
		const prompt = `Analyze the following images. The first set of images are existing profile photos of a person. The final image is a new selfie taken for verification. Is the person in the selfie the same person as in the profile photos? The selfie should be a clear, recent photo of the person. Respond with ONLY a JSON object in the format: {"isMatch": boolean, "reason": "Briefly explain your decision, e.g., 'Facial features are consistent across all images.' or 'The person in the selfie appears to be different.' "}.`;

		const imageParts = [
			...profilePhotos.map((p) => fileToGenerativePart(p.base64, p.mimeType)),
			fileToGenerativePart(selfie.base64, selfie.mimeType),
		];

		const contents = { parts: [...imageParts, { text: prompt }] };

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model: "gemini-pro",
				contents,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							isMatch: { type: Type.BOOLEAN },
							reason: { type: Type.STRING },
						},
						required: ["isMatch", "reason"],
					},
				},
			})
		);

		return JSON.parse(response.text) as { isMatch: boolean; reason: string };
	} catch (error) {
		console.error("Error verifying user profile:", error);
		throw new Error(
			"The AI verification service could not process the images. Please try again later."
		);
	}
};

export const generateAIContentFromImage = async (
	base64Image: string,
	mimeType: string
): Promise<string> => {
	try {
		const imagePart = fileToGenerativePart(base64Image, mimeType);
		const textPart = {
			text: "Describe this image for a photo caption on a matrimonial profile. The person in the photo is the user. Be positive, warm, and charming. Make it short, under 15 words.",
		};

		const response: GenerateContentResponse =
			await callGeminiWithRetries<GenerateContentResponse>(() =>
				ai.models.generateContent({
					model,
					contents: { parts: [imagePart, textPart] },
					config: { temperature: 0.5 },
				})
			);

		return response.text;
	} catch (error) {
		console.error("Error generating AI content from image:", error);
		throw new Error(
			"The AI assistant could not process the image. Please try again later."
		);
	}
};

export const glowUpPhoto = async (
	base64Image: string,
	mimeType: string
): Promise<string> => {
	try {
		const imagePart = {
			inlineData: {
				data: base64Image,
				mimeType: mimeType,
			},
		};
		const textPart = {
			text: "Glow up this photo for a dating profile. Make it look more professional, vibrant, and flattering, like a high-quality portrait. Improve the lighting and composition but keep the person recognizable. The output should only be the image.",
		};

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model: "gemini-pro",
				contents: { parts: [imagePart, textPart] },
				config: {
					responseModalities: [Modality.IMAGE],
				},
			})
		);

		for (const part of response.candidates[0].content.parts) {
			if (part.inlineData) {
				return part.inlineData.data;
			}
		}

		const textResponse = response.text;
		throw new Error(
			`AI did not return an image. Response: ${
				textResponse || "No text response available."
			}`
		);
	} catch (error) {
		console.error("Error during photo glow up:", error);
		throw new Error(
			"The AI couldn't enhance the photo. It might be too busy or the image could not be processed."
		);
	}
};

export const generateProfileSummary = async (
	profile: UserProfile
): Promise<string> => {
	try {
		const prompt = `Summarize this matrimonial profile in a friendly, concise paragraph (around 50 words). Highlight their key personality traits and what they're looking for. Profile: ${JSON.stringify(
			profile
		)}`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text;
	} catch (error) {
		console.error("Error generating profile summary:", error);
		throw new Error(
			"The AI assistant could not generate a summary. Please try again later."
		);
	}
};

export const generatePartnerPreferences = async (
	profile: UserProfile
): Promise<UserProfile["partnerPreferences"]> => {
	try {
		const prompt = `Based on this user's profile, suggest reasonable partner preferences for age range, religion, and profession. Profile: ${JSON.stringify(
			profile
		)}. Respond with ONLY a JSON object in the format: {"ageRange": "X-Y", "religion": "...", "profession": "..."}.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							ageRange: { type: Type.STRING },
							religion: { type: Type.STRING },
							profession: { type: Type.STRING },
						},
						required: ["ageRange", "religion", "profession"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error generating partner preferences:", error);
		throw new Error(
			"The AI assistant could not suggest preferences. Please try again later."
		);
	}
};

export const generateProfileReview = async (
	profile: UserProfile
): Promise<AIProfileReview> => {
	try {
		const prompt = `Review this matrimonial profile. Provide an overall score out of 100. Give constructive feedback on the bio, story, and photos. The feedback should be encouraging and actionable. Profile: ${JSON.stringify(
			profile
		)}. Respond with ONLY a JSON object in the format: {"overallScore": number, "bioFeedback": "...", "storyFeedback": "...", "photoFeedback": "..."}.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							overallScore: { type: Type.INTEGER },
							bioFeedback: { type: Type.STRING },
							storyFeedback: { type: Type.STRING },
							photoFeedback: { type: Type.STRING },
						},
						required: [
							"overallScore",
							"bioFeedback",
							"storyFeedback",
							"photoFeedback",
						],
					},
				},
			})
		);
		return JSON.parse(response.text) as AIProfileReview;
	} catch (error) {
		console.error("Error generating profile review:", error);
		throw new Error(
			"The AI assistant could not generate a profile review. Please try again later."
		);
	}
};

export const generateIcebreakers = async (
	currentUser: UserProfile,
	otherProfile: UserProfile
): Promise<string> => {
	try {
		const prompt = `Generate 3 creative and personalized icebreaker messages for ${
			currentUser.name
		} to send to ${
			otherProfile.name
		}. Base them on their shared interests and profiles. My Profile: ${JSON.stringify(
			currentUser
		)}. Their Profile: ${JSON.stringify(
			otherProfile
		)}. Separate each icebreaker with a newline.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text;
	} catch (error) {
		console.error("Error generating icebreakers:", error);
		throw new Error(
			"The AI assistant could not generate icebreakers. Please try again later."
		);
	}
};

export const getDailyPicks = async (
	currentUser: UserProfile,
	otherUsers: UserProfile[]
): Promise<number[]> => {
	try {
		const prompt = `From the list of users, select the top 3 most compatible matches for the current user. Consider their bio, interests, and preferences. Current User: ${JSON.stringify(
			currentUser
		)}. Other Users: ${JSON.stringify(
			otherUsers.map((u) => ({
				id: u.id,
				bio: u.bio,
				interests: u.interestTags,
				preferences: u.partnerPreferences,
			}))
		)}. Respond with ONLY a JSON array of user IDs, like [id1, id2, id3].`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: { type: Type.INTEGER },
					},
				},
			})
		);
		return JSON.parse(response.text) as number[];
	} catch (error) {
		console.error("Error getting daily picks:", error);
		throw new Error(
			"The AI assistant could not find daily picks. Please try again later."
		);
	}
};

export const parseSearchQuery = async (
	query: string
): Promise<AIFilterCriteria> => {
	try {
		const prompt = `Parse this search query into a structured filter object. Extract keywords, professions, cities, religion, and an age range. Query: "${query}". Respond with ONLY a JSON object in the format: {"keywords": [], "professions": [], "cities": [], "religion": "", "minAge": number, "maxAge": number}. If a field isn't mentioned, omit it or leave it empty.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
							professions: { type: Type.ARRAY, items: { type: Type.STRING } },
							cities: { type: Type.ARRAY, items: { type: Type.STRING } },
							religion: { type: Type.STRING },
							minAge: { type: Type.INTEGER },
							maxAge: { type: Type.INTEGER },
						},
					},
				},
			})
		);
		return JSON.parse(response.text) as AIFilterCriteria;
	} catch (error) {
		console.error("Error parsing search query:", error);
		throw new Error(
			"The AI assistant could not understand your search. Please try rephrasing it."
		);
	}
};

export const findBlindDateMatch = async (
	currentUser: UserProfile,
	availableUsers: UserProfile[]
): Promise<{ matchId: number | null; introMessage: string }> => {
	try {
		const prompt = `Find the most unexpectedly compatible match for the Current User from the list of Available Users based on deeper personality traits, not just superficial interests. Current User: ${JSON.stringify(
			currentUser
		)}. Available Users: ${JSON.stringify(
			availableUsers
		)}. Then, write a fun, mysterious intro message from the AI to both users to kick off their blind date chat. Respond with ONLY a JSON object in the format: {"matchId": number, "introMessage": "..."}. If no suitable match is found, return "matchId": null.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							matchId: { type: Type.INTEGER, nullable: true },
							introMessage: { type: Type.STRING },
						},
						required: ["matchId", "introMessage"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error finding blind date match:", error);
		throw new Error(
			"The AI assistant could not find a blind date match. Please try again later."
		);
	}
};

export interface InitialAppData {
	greeting: string;
	briefing: DailyBriefing;
	weeklyGoal: Omit<WeeklyGoal, "isComplete">;
	dailyPickIds: number[];
}

export const getInitialAppData = async (
	currentUser: UserProfile,
	conversations: Conversation[],
	otherUsers: UserProfile[]
): Promise<InitialAppData> => {
	try {
		const otherUsersSummary = otherUsers.map((u) => ({
			id: u.id,
			bio: u.bio,
			interests: u.interestTags,
			preferences: u.partnerPreferences,
		}));

		const prompt = `
        Based on the user's profile and activity, generate a personalized home screen briefing and select up to 3 compatible daily picks from the available users list.

        Current User: ${JSON.stringify(currentUser)}
        Number of conversations started: ${conversations.length}
        Available Other Users for Picks: ${JSON.stringify(otherUsersSummary)}

        Respond with ONLY a JSON object in the specified format. If there are no other users, or no suitable picks, return an empty array for dailyPickIds.
        `;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							greeting: {
								type: Type.STRING,
								description: `A warm, friendly, and slightly different greeting for the user named ${currentUser.name}.`,
							},
							briefing: {
								type: Type.OBJECT,
								properties: {
									profileTip: { type: Type.STRING },
									conversationStarter: { type: Type.STRING },
								},
								required: ["profileTip", "conversationStarter"],
							},
							weeklyGoal: {
								type: Type.OBJECT,
								properties: {
									title: { type: Type.STRING },
									description: { type: Type.STRING },
									emoji: { type: Type.STRING },
									featureTarget: {
										type: Type.STRING,
										enum: ["CHATS", "COACH", "MATCHES", "PROFILE"],
									},
								},
								required: ["title", "description", "emoji", "featureTarget"],
							},
							dailyPickIds: {
								type: Type.ARRAY,
								items: { type: Type.INTEGER },
								description:
									"An array of up to 3 user IDs for the most compatible daily picks. Can be empty.",
							},
						},
						required: ["greeting", "briefing", "weeklyGoal", "dailyPickIds"],
					},
				},
			})
		);

		return JSON.parse(response.text) as InitialAppData;
	} catch (error) {
		console.error("Error getting initial app data:", error);
		throw new Error(
			"Could not load your personalized dashboard. Please try refreshing the page."
		);
	}
};

export const explainMatch = async (
	currentUser: UserProfile,
	otherProfile: UserProfile
): Promise<MatchExplanation> => {
	try {
		const prompt = `Explain why ${
			otherProfile.name
		} is a good potential match for ${
			currentUser.name
		}. Analyze both profiles to find points of compatibility in lifestyle, values, and interests. Create a catchy headline for the match. My Profile: ${JSON.stringify(
			currentUser
		)}. Their Profile: ${JSON.stringify(
			otherProfile
		)}. Respond with ONLY a JSON object in the format: {"headline": "...", "detailedReasoning": "..."}.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							headline: { type: Type.STRING },
							detailedReasoning: { type: Type.STRING },
						},
						required: ["headline", "detailedReasoning"],
					},
				},
			})
		);
		return JSON.parse(response.text) as MatchExplanation;
	} catch (error) {
		console.error("Error explaining match:", error);
		throw new Error(
			"The AI assistant could not explain this match. Please try again later."
		);
	}
};

export const generateConnectionNudges = async (
	conversations: Conversation[],
	allProfiles: UserProfile[],
	currentUser: UserProfile
): Promise<ConnectionNudge[]> => {
	try {
		const prompt = `Analyze these conversations. Identify up to 2 promising chats that have gone quiet (stalled for 3+ days, but had a good start). For each, create a thoughtful, non-pushy suggestion to revive the conversation. Current User ID: ${
			currentUser.id
		}. Profiles: ${JSON.stringify(
			allProfiles
		)}. Conversations: ${JSON.stringify(
			conversations
		)}. Respond with ONLY a JSON array in the format: [{"conversationId": "...", "suggestion": "...", "otherUserName": "..."}]. If no chats fit, return an empty array.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: {
							type: Type.OBJECT,
							properties: {
								conversationId: { type: Type.STRING },
								suggestion: { type: Type.STRING },
								otherUserName: { type: Type.STRING },
							},
							required: ["conversationId", "suggestion", "otherUserName"],
						},
					},
				},
			})
		);
		return JSON.parse(response.text) as ConnectionNudge[];
	} catch (error) {
		console.error("Error generating connection nudges:", error);
		throw new Error(
			"The AI assistant could not generate connection nudges. Please try again later."
		);
	}
};

export const planDateWithConcierge = async (
	idea: string,
	location: string,
	time: string
): Promise<DatePlan> => {
	try {
		const prompt = `Find 3 real, highly-rated local venues for a date in ${location} around ${time}. The date idea is: "${idea}". Respond with ONLY a JSON array of objects in the format: [{"name": "...", "description": "...", "address": "..."}]. Do not include any other text or markdown.`;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					tools: [{ googleSearch: {} }],
				},
			})
		);

		const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
		const webSources: WebSource[] = [];
		const sourceMap = new Map<string, WebSource>();
		if (groundingMetadata?.groundingChunks) {
			for (const sourceChunk of groundingMetadata.groundingChunks) {
				if (sourceChunk.web?.uri && !sourceMap.has(sourceChunk.web.uri)) {
					const newSource: WebSource = {
						uri: sourceChunk.web.uri,
						title: sourceChunk.web.title || sourceChunk.web.uri,
					};
					sourceMap.set(newSource.uri, newSource);
					webSources.push(newSource);
				}
			}
		}

		let jsonString = response.text.trim();
		const startIndex = jsonString.indexOf("[");
		const endIndex = jsonString.lastIndexOf("]");
		if (startIndex !== -1 && endIndex !== -1) {
			jsonString = jsonString.substring(startIndex, endIndex + 1);
		} else {
			throw new Error("AI response was not in the expected format.");
		}

		const venues: DateVenue[] = JSON.parse(jsonString);

		return { venues, sources: webSources };
	} catch (error) {
		console.error("Error planning date with concierge:", error);
		throw new Error(
			"The AI concierge couldn't find any venues right now. Please try a different search."
		);
	}
};

export const generateWhatIfScenario = async (
	currentUser: UserProfile,
	otherProfile: UserProfile,
	vibe: WhatIfVibe
): Promise<WhatIfScenario> => {
	try {
		const prompt = `Based on these two profiles, create a short, fun, and slightly romantic "what if" story about a hypothetical first meeting or date.
        The tone should be charming and imaginative, with a specific vibe of "${
					vibe.name
				} ${vibe.emoji}". The story should reflect this vibe.
        My Profile: ${JSON.stringify({
					name: currentUser.name,
					interests: currentUser.interestTags,
					bio: currentUser.bio,
				})}
        Their Profile: ${JSON.stringify({
					name: otherProfile.name,
					interests: otherProfile.interestTags,
					bio: otherProfile.bio,
				})}

        Respond ONLY with a JSON object in the specified format. The story should be about 100-120 words. The emoji should match the vibe of the story. The title should be catchy.`;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							emoji: {
								type: Type.STRING,
								description:
									"A single emoji that captures the vibe of the story.",
							},
							title: {
								type: Type.STRING,
								description: "A catchy, short title for the story.",
							},
							story: {
								type: Type.STRING,
								description: "The what-if story, around 100-120 words.",
							},
						},
						required: ["emoji", "title", "story"],
					},
				},
			})
		);

		const scenario = JSON.parse(response.text) as Omit<WhatIfScenario, "vibe">;
		return { ...scenario, vibe };
	} catch (error) {
		console.error("Error generating What If scenario:", error);
		throw new Error(
			"The AI assistant could not generate a scenario. Please try again later."
		);
	}
};

export const continueWhatIfStory = async (
	existingStory: string,
	vibe: WhatIfVibe
): Promise<string> => {
	const prompt = `You are a creative and romantic storyteller. Continue the following story in a fun and engaging way, adding just one or two more paragraphs.
    Maintain the original charming vibe of "${vibe.name} ${vibe.emoji}". Do not repeat the initial story. Just provide the next part of the story.

    Here is the story so far:
    ---
    ${existingStory}
    ---

    What happens next?`;

	try {
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					temperature: 0.8,
					topP: 1,
					topK: 32,
				},
			})
		);

		return `\n\n${response.text}`;
	} catch (error) {
		console.error("Error continuing What If story:", error);
		throw new Error(
			"The AI assistant could not continue the story. Please try again later."
		);
	}
};

export const playRPS = async (
	userChoice: RPSChoice
): Promise<{ aiChoice: RPSChoice; result: RPSResult }> => {
	// Plays Rock, Paper, Scissors against the AI using the Gemini API for a more dynamic opponent.
	const prompt = `
        Let's play a game of Rock, Paper, Scissors.
        My choice is: ${userChoice}.
        What is your choice?
        Based on my choice of ${userChoice} and your choice, what is the result from my perspective (win, lose, or draw)?

        Respond ONLY with a JSON object in the specified format. Your choice must be one of 'rock', 'paper', or 'scissors'. The result must be one of 'win', 'lose', or 'draw'.
    `;

	try {
		// We want a very low latency response, so we disable thinking.
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							aiChoice: {
								type: Type.STRING,
								enum: ["rock", "paper", "scissors"],
							},
							result: {
								type: Type.STRING,
								enum: ["win", "lose", "draw"],
							},
						},
						required: ["aiChoice", "result"],
					},
					thinkingConfig: { thinkingBudget: 0 }, // For low latency game
				},
			})
		);

		const result = JSON.parse(response.text);

		// Basic validation, although schema should handle this.
		if (
			["rock", "paper", "scissors"].includes(result.aiChoice) &&
			["win", "lose", "draw"].includes(result.result)
		) {
			return result as { aiChoice: RPSChoice; result: RPSResult };
		} else {
			console.error("Invalid response from Gemini for RPS:", result);
			throw new Error("Invalid response from AI opponent.");
		}
	} catch (error) {
		console.error("Error playing RPS with Gemini, using fallback:", error);
		// Fallback to local logic if API fails, so the game doesn't break.
		const choices: RPSChoice[] = ["rock", "paper", "scissors"];
		const aiChoice = choices[Math.floor(Math.random() * choices.length)];

		let result: RPSResult;
		if (userChoice === aiChoice) {
			result = "draw";
		} else if (
			(userChoice === "rock" && aiChoice === "scissors") ||
			(userChoice === "scissors" && aiChoice === "paper") ||
			(userChoice === "paper" && aiChoice === "rock")
		) {
			result = "win";
		} else {
			result = "lose";
		}
		return { aiChoice, result };
	}
};

export const generateGuessTheVibeScenario = async (
	currentUser: UserProfile,
	otherUsers: UserProfile[]
): Promise<GuessTheVibeScenario> => {
	try {
		if (otherUsers.length === 0) {
			throw new Error("No other users available to create a scenario.");
		}

		const otherProfile =
			otherUsers[Math.floor(Math.random() * otherUsers.length)];

		const prompt = `
            You are a creative writer for a dating app game called "Guess the Vibe".
            Your task is to create a scenario based on two user profiles.
            Current User: ${JSON.stringify({
							name: currentUser.name,
							interests: currentUser.interestTags,
							profession: currentUser.profession,
						})}
            Other User: ${JSON.stringify({
							name: otherProfile.name,
							interests: otherProfile.interestTags,
							profession: otherProfile.profession,
						})}

            Based on these profiles, please generate:
            1. A short, one or two-sentence summary of a hypothetical, early-stage conversation between them.
            2. A "correct vibe" that accurately describes this conversation (e.g., "Playful & Witty", "Deep & Thoughtful", "Curious & Inquisitive", "Adventurous & Bold").
            3. An array of 4 "vibe options". This array must include the correct vibe and three other plausible but incorrect "distractor" vibes. The correct vibe should be randomly placed in the array.

            Respond ONLY with a JSON object in the specified format.
        `;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							conversationSummary: {
								type: Type.STRING,
								description: "A short summary of a hypothetical conversation.",
							},
							correctVibe: {
								type: Type.STRING,
								description: "The correct vibe of the conversation.",
							},
							vibeOptions: {
								type: Type.ARRAY,
								items: { type: Type.STRING },
								description:
									"An array of 4 vibe options, including the correct one.",
							},
						},
						required: ["conversationSummary", "correctVibe", "vibeOptions"],
					},
				},
			})
		);

		const scenarioData = JSON.parse(response.text) as Omit<
			GuessTheVibeScenario,
			"otherProfileId"
		>;

		if (scenarioData.vibeOptions.length !== 4) {
			throw new Error("AI generated an invalid number of vibe options.");
		}
		if (!scenarioData.vibeOptions.includes(scenarioData.correctVibe)) {
			scenarioData.vibeOptions[Math.floor(Math.random() * 4)] =
				scenarioData.correctVibe;
		}

		return {
			...scenarioData,
			otherProfileId: otherProfile.id,
		};
	} catch (error) {
		console.error("Error generating Guess The Vibe scenario:", error);
		throw new Error(
			"The AI assistant could not generate a scenario. Please try again later."
		);
	}
};

export const generateGuessThePromptScenario =
	async (): Promise<GuessThePromptScenario> => {
		try {
			// Step 1: Generate a creative prompt for an image.
			const promptGenerationResponse =
				await callGeminiWithRetries<GenerateContentResponse>(() =>
					ai.models.generateContent({
						model,
						contents:
							"Generate a single, creative, visually interesting, SFW prompt for an image generation model. The prompt should be a short sentence or phrase. Examples: 'A robot holding a red skateboard', 'A neon hologram of a cat driving at top speed', 'An impressionist oil painting of a sunflower field at dusk'. Respond with ONLY the prompt text.",
						config: { temperature: 1.0 },
					})
				);
			const correctPrompt = promptGenerationResponse.text.trim();

			// Step 2: Generate the image using the created prompt.
			const imageResponse = await callGeminiWithRetries<{
				generatedImages: GeneratedImage[];
			}>(() =>
				ai.models.generateImages({
					model: "imagen-4.0-generate-001",
					prompt: correctPrompt,
					config: {
						numberOfImages: 1,
						outputMimeType: "image/jpeg",
						aspectRatio: "1:1",
					},
				})
			);

			if (
				!imageResponse.generatedImages ||
				imageResponse.generatedImages.length === 0
			) {
				throw new Error(
					"Image generation failed to produce an image for the game."
				);
			}
			const imageBase64 = imageResponse.generatedImages[0].image.imageBytes;

			// Step 3: Generate three plausible but incorrect "distractor" prompts.
			const distractorGenerationPrompt = `
            Given the following image prompt: "${correctPrompt}"
            Generate three plausible but incorrect "distractor" prompts for a "guess the prompt" game.
            The distractors should be similar in theme or style, but describe a different image. They must be incorrect.

            Respond ONLY with a JSON object in the format: { "distractors": ["...", "...", "..."] }. The array must contain exactly 3 strings.
        `;

			const distractorResponse =
				await callGeminiWithRetries<GenerateContentResponse>(() =>
					ai.models.generateContent({
						model,
						contents: distractorGenerationPrompt,
						config: {
							responseMimeType: "application/json",
							responseSchema: {
								type: Type.OBJECT,
								properties: {
									distractors: {
										type: Type.ARRAY,
										items: { type: Type.STRING },
									},
								},
								required: ["distractors"],
							},
						},
					})
				);

			const { distractors } = JSON.parse(distractorResponse.text);

			if (!distractors || distractors.length !== 3) {
				throw new Error("Failed to generate distractor prompts.");
			}

			// Step 4: Combine, shuffle, and return.
			const promptOptions = [correctPrompt, ...distractors].sort(
				() => Math.random() - 0.5
			);

			return {
				imageBase64,
				promptOptions,
				correctPrompt,
			};
		} catch (error) {
			console.error("Error generating Guess The Prompt scenario:", error);
			throw new Error(
				"The AI assistant could not generate a game round. Please try again later."
			);
		}
	};

export const generateVibeWeaverScenario = async (
	user1: UserProfile,
	user2: UserProfile,
	storyHistory: { user1Choice: string; user2Choice: string; story: string }[]
): Promise<VibeWeaverStorySegment> => {
	try {
		const historySummary = storyHistory
			.map(
				(turn) =>
					`Previously: ${turn.story}\n${user1.name} chose: "${turn.user1Choice}". ${user2.name} chose: "${turn.user2Choice}".`
			)
			.join("\n\n");

		const prompt = `
            You are a creative storyteller for a dating app game called "Vibe Weaver".
            Two users, ${user1.name} and ${
			user2.name
		}, are weaving a collaborative story.
            Their profiles:
            - ${user1.name}: ${
			user1.bio
		} (Interests: ${user1.interestTags?.join(", ")})
            - ${user2.name}: ${
			user2.bio
		} (Interests: ${user2.interestTags?.join(", ")})

            Story so far:
            ${historySummary}

            Based on this, generate the NEXT short paragraph of the story (2-3 sentences). The story should feel romantic, fun, or intriguing.
            Then, provide two distinct choices for the user to make. Each choice must have a corresponding personality trait ('Adventurous', 'Cautious', 'Romantic', 'Pragmatic', 'Humorous', 'Serious').

            Respond ONLY with a JSON object in the specified format.
        `;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							storyText: { type: Type.STRING },
							choices: {
								type: Type.ARRAY,
								items: {
									type: Type.OBJECT,
									properties: {
										text: { type: Type.STRING },
										trait: {
											type: Type.STRING,
											enum: [
												"Adventurous",
												"Cautious",
												"Romantic",
												"Pragmatic",
												"Humorous",
												"Serious",
											],
										},
									},
									required: ["text", "trait"],
								},
							},
						},
						required: ["storyText", "choices"],
					},
				},
			})
		);

		const result = JSON.parse(response.text) as VibeWeaverStorySegment;
		if (result.choices.length !== 2) {
			throw new Error("AI did not generate exactly two choices.");
		}
		return result;
	} catch (error) {
		console.error("Error generating Vibe Weaver scenario:", error);
		throw new Error(
			"The AI assistant could not continue the story. Please try again later."
		);
	}
};

export const analyzeVibeWeaverResults = async (
	user1: UserProfile,
	user2: UserProfile,
	choices: { user1Trait: string; user2Trait: string }[]
): Promise<VibeWeaverReport> => {
	try {
		const prompt = `
            Analyze the compatibility of two users, ${user1.name} and ${user2.name}, based on their choices in a story game.
            Here are the traits they exhibited over 3 rounds:
            - Round 1: ${user1.name} was ${choices[0].user1Trait}, ${user2.name} was ${choices[0].user2Trait}.
            - Round 2: ${user1.name} was ${choices[1].user1Trait}, ${user2.name} was ${choices[1].user2Trait}.
            - Round 3: ${user1.name} was ${choices[2].user1Trait}, ${user2.name} was ${choices[2].user2Trait}.

            Based on this pattern of choices, please generate:
            1. A catchy "Vibe Tapestry" title for their dynamic (e.g., "The Spontaneous Explorers", "The Thoughtful Harmonizers").
            2. A short, insightful analysis of their compatibility style, highlighting how they complement or align with each other.
            3. A creative conversation starter they can use to talk about their shared story.

            Respond ONLY with a JSON object in the specified format.
        `;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							title: { type: Type.STRING },
							analysis: { type: Type.STRING },
							conversationStarter: { type: Type.STRING },
						},
						required: ["title", "analysis", "conversationStarter"],
					},
				},
			})
		);

		return JSON.parse(response.text) as VibeWeaverReport;
	} catch (error) {
		console.error("Error analyzing Vibe Weaver results:", error);
		throw new Error(
			"The AI assistant could not analyze your results. Please try again later."
		);
	}
};

export const generateCoupleComic = async (
	currentUser: UserProfile,
	otherProfile: UserProfile,
	scenario: string
): Promise<string> => {
	try {
		const detailedPrompt = `Generate a single image containing a 3-panel comic strip, arranged vertically.
        The style must be a simple, cute, flat color webcomic style with charming characters and clean lines.

        Characters:
        - Character 1 (${
					currentUser.name
				}): Based on this profile: ${JSON.stringify({
			profession: currentUser.profession,
			interests: currentUser.interestTags,
		})}. Depict them in a stylized, simple way.
        - Character 2 (${
					otherProfile.name
				}): Based on this profile: ${JSON.stringify({
			profession: otherProfile.profession,
			interests: otherProfile.interestTags,
		})}. Depict them in a stylized, simple way.

        Scenario: ${scenario}

        Based on the scenario, create a short, sweet, 3-part story.
        For example, if the scenario is "a picnic that gets rained on", the panels could be:
        - Panel 1: The two characters happily setting up a picnic under a sunny sky.
        - Panel 2: A single, large raindrop falls on the character's nose. They look up, surprised.
        - Panel 3: They are now huddled under a blanket, sharing a sandwich, as rain falls around them. They are both smiling.

        Create a similar 3-panel narrative for the user-provided scenario. The comic should have a heartwarming or humorous tone. No dialogue text or speech bubbles in the image. The story should be told visually.
        The final output should be a single, cohesive image.`;

		const response = await callGeminiWithRetries<{
			generatedImages: GeneratedImage[];
		}>(() =>
			ai.models.generateImages({
				model: "imagen-4.0-generate-001",
				prompt: detailedPrompt,
				config: {
					numberOfImages: 1,
					outputMimeType: "image/jpeg",
					aspectRatio: "9:16",
				},
			})
		);

		if (!response.generatedImages || response.generatedImages.length === 0) {
			throw new Error("Image generation failed to produce an image.");
		}

		return response.generatedImages[0].image.imageBytes;
	} catch (error) {
		console.error("Error generating couple comic:", error);
		throw new Error(
			"The AI could not generate a comic. The service may be busy or the prompt may have been too complex."
		);
	}
};

export const generatePeaceKeeperResponse = async (
	whatHappened: string,
	whatIWantToSay: string
): Promise<PeaceKeeperReport> => {
	try {
		const prompt = `
            You are a relationship counselor AI named Peace Keeper. A user is in a conflict with their partner and needs help de-escalating.

            The situation: "${whatHappened}"
            What the user wants to say: "${whatIWantToSay}"

            Your task is to provide helpful, non-confrontational communication tools. Respond ONLY with a JSON object in the specified format.

            1.  **reframedMessage**: Rewrite the user's message using "I" statements. Focus on expressing feelings without blaming the partner. The tone should be calm, vulnerable, and aimed at opening a dialogue, not winning an argument.
            2.  **talkingPoints**: Provide 2-3 bullet points of advice for the user on how to approach this conversation. These should be actionable tips like "Find a calm time to talk" or "Listen to their side without interrupting."
            3.  **partnerPerspective**: Write a short paragraph that gently suggests what the partner might be feeling or thinking. This should foster empathy. Frame it as a possibility, e.g., "It's possible your partner might be feeling..."
        `;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							reframedMessage: { type: Type.STRING },
							talkingPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
							partnerPerspective: { type: Type.STRING },
						},
						required: [
							"reframedMessage",
							"talkingPoints",
							"partnerPerspective",
						],
					},
				},
			})
		);

		return JSON.parse(response.text) as PeaceKeeperReport;
	} catch (error) {
		console.error("Error generating Peace Keeper response:", error);
		throw new Error(
			"The AI assistant could not provide advice. Please try again later."
		);
	}
};

export const generatePeaceKeeperScenario =
	async (): Promise<PeaceKeeperScenario> => {
		try {
			const prompt = `
            You are a creative writer for a dating app game called "Peace Keeper".
            Your task is to create a plausible, common, low-stakes conflict scenario for a couple.
            Then, write a harsh, blaming, or accusatory message that one person might send in that situation.

            Examples:
            - Scenario: "Your partner was supposed to meet you for a date but is running 30 minutes late and hasn't messaged you." Harsh Message: "Where are you? You're always late, I'm so tired of this."
            - Scenario: "You and your partner are trying to decide on a movie, but they keep shooting down all of your suggestions without offering any of their own." Harsh Message: "Fine, if you hate all my ideas so much, you pick something. You never want to watch what I want to."

            Respond ONLY with a JSON object in the specified format.
        `;

			const response = await callGeminiWithRetries<GenerateContentResponse>(
				() =>
					ai.models.generateContent({
						model,
						contents: prompt,
						config: {
							responseMimeType: "application/json",
							responseSchema: {
								type: Type.OBJECT,
								properties: {
									scenario: { type: Type.STRING },
									harshMessage: { type: Type.STRING },
								},
								required: ["scenario", "harshMessage"],
							},
						},
					})
			);

			return JSON.parse(response.text) as PeaceKeeperScenario;
		} catch (error) {
			console.error("Error generating Peace Keeper scenario:", error);
			throw new Error(
				"The AI assistant could not generate a scenario. Please try again later."
			);
		}
	};

export const analyzePeaceKeeperResponse = async (
	scenario: string,
	harshMessage: string,
	userResponse: string
): Promise<PeaceKeeperAnalysis> => {
	try {
		const prompt = `
            You are a relationship counselor AI for a dating app game. A user is practicing de-escalation.
            The conflict scenario was: "${scenario}"
            The original harsh message was: "${harshMessage}"
            The user's rewritten, constructive response was: "${userResponse}"

            Your task is to analyze the user's response and provide feedback. Respond ONLY with a JSON object in the specified format.
            1.  **score**: An integer score from 0 to 100. High scores are for responses that use "I" statements, express feelings without blame, validate the partner's perspective (if applicable), and aim for collaboration. Low scores are for responses that are still blaming, passive-aggressive, or demanding.
            2.  **feedback**: An array of 1-2 strings highlighting what the user did well. E.g., "Great use of 'I feel' to express your emotions."
            3.  **suggestions**: An array of 1-2 strings with actionable tips for improvement. E.g., "Try to also suggest a specific time to talk about it."
            4.  **exampleResponse**: Your version of an ideal response to the situation.
        `;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							score: { type: Type.INTEGER },
							feedback: { type: Type.ARRAY, items: { type: Type.STRING } },
							suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
							exampleResponse: { type: Type.STRING },
						},
						required: ["score", "feedback", "suggestions", "exampleResponse"],
					},
				},
			})
		);

		return JSON.parse(response.text) as PeaceKeeperAnalysis;
	} catch (error) {
		console.error("Error analyzing Peace Keeper response:", error);
		throw new Error(
			"The AI assistant could not provide analysis. Please try again later."
		);
	}
};

export const generateProfileVibe = async (
	profile: UserProfile
): Promise<string> => {
	try {
		const prompt = `Based on this user's profile, generate a single, short, catchy "vibe" sentence (under 10 words) that summarizes their personality. Profile: ${JSON.stringify(
			{
				bio: profile.bio,
				profession: profile.profession,
				interestTags: profile.interestTags,
			}
		)}. Respond with ONLY the sentence. Example: "An adventurous architect who loves jazz."`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text.trim();
	} catch (error) {
		console.error("Error generating profile vibe:", error);
		throw new Error(
			"The AI assistant could not generate a vibe. Please try again later."
		);
	}
};

export const generateGoalEmoji = async (goalTitle: string): Promise<string> => {
	try {
		const prompt = `Generate a single, relevant emoji for this couple's goal: "${goalTitle}". Respond with ONLY the emoji.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text.trim();
	} catch (error) {
		console.error("Error generating goal emoji:", error);
		return "🎯"; // Return a default emoji on error
	}
};

export const generateGoalSuggestions = async (
	user1: UserProfile,
	user2: UserProfile,
	conversation: Conversation
): Promise<Omit<CoupleGoal, "id" | "isComplete" | "suggestedBy">[]> => {
	try {
		const prompt = `Based on the profiles of ${user1.name} and ${
			user2.name
		} and their recent conversation, suggest 3 diverse, actionable, and fun goals for them to accomplish together. For each goal, provide a title and a single relevant emoji. The goals should be things a couple can work towards, like "Learn a new recipe together" or "Plan a weekend trip".

        User 1 Profile: ${JSON.stringify({
					interests: user1.interestTags,
					profession: user1.profession,
				})}
        User 2 Profile: ${JSON.stringify({
					interests: user2.interestTags,
					profession: user2.profession,
				})}
        Conversation Snippet: ${JSON.stringify(
					conversation.messages.slice(-10).map((m) => m.text)
				)}

        Respond ONLY with a JSON array in the format: [{"title": "...", "emoji": "..."}, ...].`;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: {
							type: Type.OBJECT,
							properties: {
								title: { type: Type.STRING },
								emoji: { type: Type.STRING },
							},
							required: ["title", "emoji"],
						},
					},
				},
			})
		);

		return JSON.parse(response.text) as Omit<
			CoupleGoal,
			"id" | "isComplete" | "suggestedBy"
		>[];
	} catch (error) {
		console.error("Error generating goal suggestions:", error);
		throw new Error(
			"The AI assistant could not suggest any goals. Please try again later."
		);
	}
};

export const generateFakeProfile = async (
	inspirationProfile: UserProfile
): Promise<FakeProfile> => {
	try {
		const prompt = `
        Based on this real dating profile, create a *plausible but completely fictional* new profile for a game.
        The goal is to create a profile that is hard to distinguish from a real person.
        It should be different from the inspiration profile, but have a similar level of detail and realism.
        Inspiration Profile: ${JSON.stringify({
					name: inspirationProfile.name,
					age: inspirationProfile.age,
					city: inspirationProfile.city,
					profession: inspirationProfile.profession,
					bio: inspirationProfile.bio,
					interestTags: inspirationProfile.interestTags,
				})}

        Generate the following fields for the new fictional profile:
        - name: A common but different first and last name.
        - age: A similar age, +/- 5 years.
        - city: A different major city in the same country.
        - profession: A different but plausible profession.
        - bio: A short, engaging bio (around 30 words) that sounds like a real person wrote it.
        - story: A longer story (around 100 words) that elaborates on their personality and what they are looking for.
        - interestTags: An array of 5-7 plausible interest tags.
        - avatarPrompt: A detailed prompt for generating a photorealistic portrait for this fictional person. E.g., "Photorealistic portrait of a 32-year-old Indian software engineer named Priya, smiling warmly, with glasses and shoulder-length black hair, in a casual setting like a cafe."

        Respond ONLY with a JSON object in the specified format.
        `;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							name: { type: Type.STRING },
							age: { type: Type.INTEGER },
							city: { type: Type.STRING },
							profession: { type: Type.STRING },
							bio: { type: Type.STRING },
							story: { type: Type.STRING },
							interestTags: {
								type: Type.ARRAY,
								items: { type: Type.STRING },
							},
							avatarPrompt: { type: Type.STRING },
						},
						required: [
							"name",
							"age",
							"city",
							"profession",
							"bio",
							"story",
							"interestTags",
							"avatarPrompt",
						],
					},
				},
			})
		);

		return JSON.parse(response.text) as FakeProfile;
	} catch (error) {
		console.error("Error generating fake profile:", error);
		throw new Error(
			"The AI assistant could not generate a fake profile for the game. Please try again later."
		);
	}
};

export const generateWouldYouRatherQuestions = async (
	user1: UserProfile,
	user2: UserProfile
): Promise<WouldYouRatherQuestion[]> => {
	try {
		const prompt = `
            Based on the profiles of ${user1.name} and ${
			user2.name
		}, generate 3 interesting and thought-provoking "Would You Rather?" questions that could reveal personality compatibility. The questions should be fun and engaging for a dating app context.

            User 1 Profile: ${JSON.stringify({
							interests: user1.interestTags,
							bio: user1.bio,
						})}
            User 2 Profile: ${JSON.stringify({
							interests: user2.interestTags,
							bio: user2.bio,
						})}

            For each question, provide the main question and two distinct options, A and B.

            Respond ONLY with a JSON array in the format:
            [
                {"question": "Would you rather...", "optionA": "...", "optionB": "..."},
                ...
            ]
        `;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: {
							type: Type.OBJECT,
							properties: {
								question: { type: Type.STRING },
								optionA: { type: Type.STRING },
								optionB: { type: Type.STRING },
							},
							required: ["question", "optionA", "optionB"],
						},
					},
				},
			})
		);

		return JSON.parse(response.text) as WouldYouRatherQuestion[];
	} catch (error) {
		console.error("Error generating Would You Rather questions:", error);
		throw new Error(
			"The AI assistant could not generate questions. Please try again later."
		);
	}
};

export const analyzeWouldYouRatherAnswers = async (
	user1: UserProfile,
	user2: UserProfile,
	questions: WouldYouRatherQuestion[],
	answers: { user: string; opponent: string }[]
): Promise<WouldYouRatherReport> => {
	try {
		const prompt = `
            Two users, ${user1.name} and ${
			user2.name
		}, have played a "Would You Rather?" game. Analyze their compatibility based on their answers.

            Here are the questions and their choices:
            ${questions
							.map(
								(q, i) => `
            Question ${i + 1}: ${q.question}
            - ${user1.name} chose: "${answers[i].user}"
            - ${user2.name} chose: "${answers[i].opponent}"
            `
							)
							.join("")}

            Based on this, please generate:
            1. A catchy "Compatibility Vibe" title for their dynamic (e.g., "The Spontaneous Adventurers", "The Thoughtful Homebodies").
            2. A short, insightful analysis of their compatibility, highlighting where they align and where they differ in a positive way.
            3. A creative conversation starter they can use to discuss their results.

            Respond ONLY with a JSON object in the specified format.
        `;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							title: { type: Type.STRING },
							analysis: { type: Type.STRING },
							conversationStarter: { type: Type.STRING },
						},
						required: ["title", "analysis", "conversationStarter"],
					},
				},
			})
		);

		return JSON.parse(response.text) as WouldYouRatherReport;
	} catch (error) {
		console.error("Error analyzing Would You Rather answers:", error);
		throw new Error(
			"The AI assistant could not analyze your results. Please try again later."
		);
	}
};

export const generateTwoTruthsAndALie = async (
	currentUser: UserProfile
): Promise<AITwoTruthsLie> => {
	try {
		const prompt = `
            You are an AI for a dating app game. Create a "Two Truths and a Lie" scenario.
            Generate a short, interesting, fictional persona that might be compatible with this user:
            User profile: ${JSON.stringify({
							interests: currentUser.interestTags,
							profession: currentUser.profession,
						})}.

            Based on that persona, create three statements: two that are true for the persona, and one that is a plausible lie.
            The statements should be short and intriguing.

            Respond ONLY with a JSON object in the specified format. The statements array must contain exactly 3 strings. The lieIndex must be 0, 1, or 2.
        `;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							persona: {
								type: Type.STRING,
								description:
									"A short (1-2 sentence) description of a fictional persona.",
							},
							statements: {
								type: Type.ARRAY,
								items: { type: Type.STRING },
								description:
									"An array of exactly three statements. Two truths and one lie.",
							},
							lieIndex: {
								type: Type.INTEGER,
								description:
									"The index (0, 1, or 2) of the lie in the statements array.",
							},
						},
						required: ["persona", "statements", "lieIndex"],
					},
				},
			})
		);

		const result = JSON.parse(response.text) as AITwoTruthsLie;
		if (
			result.statements.length !== 3 ||
			result.lieIndex < 0 ||
			result.lieIndex > 2
		) {
			throw new Error("AI returned invalid data for Two Truths and a Lie.");
		}
		return result;
	} catch (error) {
		console.error("Error generating Two Truths and a Lie:", error);
		throw new Error(
			"The AI assistant could not generate a game round. Please try again later."
		);
	}
};

export const generateChatReply = async (
	messages: Message[]
): Promise<string> => {
	try {
		const prompt = `Given this chat history, suggest three distinct, thoughtful replies for the user. Keep them short and engaging. History: ${JSON.stringify(
			messages.slice(-5)
		)}. Separate replies with a newline.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text;
	} catch (error) {
		console.error("Error generating chat reply:", error);
		throw new Error(
			"The AI assistant could not suggest a reply. Please try again later."
		);
	}
};

export const rewriteMessage = async (
	messages: Message[],
	originalMessage: string,
	tone: string
): Promise<string> => {
	try {
		const prompt = `Rewrite this message: "${originalMessage}" to have a more "${tone}" tone. Consider the recent chat history: ${JSON.stringify(
			messages.slice(-3)
		)}. Respond with only the rewritten message.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text;
	} catch (error) {
		console.error("Error rewriting message:", error);
		throw new Error(
			"The AI assistant could not rewrite the message. Please try again later."
		);
	}
};

export const generateReplyFromAudio = async (
	messages: Message[],
	audioBase64: string,
	mimeType: string
): Promise<string> => {
	try {
		const audioPart = { inlineData: { data: audioBase64, mimeType } };
		const textPart = {
			text: `A user sent this audio message in response to a chat. First, transcribe it. Then, based on the transcription and chat history, suggest three potential text replies. History: ${JSON.stringify(
				messages.slice(-3)
			)}. Separate replies with a newline.`,
		};
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: { parts: [audioPart, textPart] },
			})
		);
		return response.text;
	} catch (error) {
		console.error("Error generating reply from audio:", error);
		throw new Error(
			"The AI assistant could not process the audio. Please try again later."
		);
	}
};

export const analyzeMessageForSafety = async (
	message: string
): Promise<SafetyAnalysisReport> => {
	try {
		const prompt = `Analyze this message for safety in a dating app context. Is it inappropriate, aggressive, or a scam? Message: "${message}". Respond with ONLY a JSON object: {"isSafe": boolean, "reason": "..."}. The reason should be brief.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							isSafe: { type: Type.BOOLEAN },
							reason: { type: Type.STRING },
						},
						required: ["isSafe", "reason"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error analyzing message for safety:", error);
		throw new Error("Could not analyze message safety at this time.");
	}
};

export const getLiveChatCoachingTip = async (
	messages: Message[]
): Promise<LiveCoachingTip> => {
	try {
		const prompt = `Act as a dating coach. Based on this chat history, provide one concise, actionable tip for the user. This could be an opportunity to ask a question, share something, or a suggestion to improve communication. History: ${JSON.stringify(
			messages.slice(-6)
		)}. Respond with ONLY a JSON object: {"tip": "...", "category": "SUGGESTION"}. Category can be OPPORTUNITY, SUGGESTION, or ENCOURAGEMENT.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							tip: { type: Type.STRING },
							category: {
								type: Type.STRING,
								enum: ["OPPORTUNITY", "SUGGESTION", "ENCOURAGEMENT"],
							},
						},
						required: ["tip", "category"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error getting live chat coaching tip:", error);
		throw new Error(
			"The AI coach could not provide a tip. Please try again later."
		);
	}
};

export const getProactiveDateSuggestion = async (
	messages: Message[],
	currentUser: UserProfile,
	otherUser: UserProfile
): Promise<ProactiveDateSuggestion> => {
	try {
		const prompt = `Analyze this chat history between ${currentUser.name} and ${
			otherUser.name
		}. Has the conversation reached a point where it would be natural and appropriate for ${
			currentUser.name
		} to suggest a date? The conversation should be positive and have progressed beyond initial pleasantries. History: ${JSON.stringify(
			messages
		)}. Respond with ONLY a JSON object: {"shouldSuggest": boolean, "reason": "...", "suggestionText": "..."}. The suggestion text should be a natural message ${
			currentUser.name
		} could send.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							shouldSuggest: { type: Type.BOOLEAN },
							reason: { type: Type.STRING },
							suggestionText: { type: Type.STRING },
						},
						required: ["shouldSuggest", "reason", "suggestionText"],
					},
				},
			})
		);
		return JSON.parse(response.text) as ProactiveDateSuggestion;
	} catch (error) {
		console.error("Error getting proactive date suggestion:", error);
		throw new Error(
			"The AI assistant could not provide a suggestion. Please try again later."
		);
	}
};

export const generateVibeCheckQuestion = async (
	messages: Message[]
): Promise<{ question: string }> => {
	try {
		const prompt = `Based on this recent conversation history, generate one fun, non-generic, open-ended "Vibe Check" question for two people to answer privately to see if they're on the same wavelength. The question should be about values, humor, or preferences. Conversation: ${JSON.stringify(
			messages.slice(-6)
		)}. Respond ONLY with a JSON object: {"question": "..."}.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							question: { type: Type.STRING },
						},
						required: ["question"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error generating Vibe Check question:", error);
		throw new Error(
			"The AI assistant could not generate a question. Please try again later."
		);
	}
};

export const analyzeVibeCheckAnswers = async (
	question: string,
	answer1: string,
	answer2: string
): Promise<VibeCheckReport> => {
	try {
		const prompt = `Two users were asked the question: "${question}". User 1 answered: "${answer1}". User 2 answered: "${answer2}". Analyze their answers for compatibility. Provide a "harmony score" from 0-100. Write a brief analysis of their alignment. Suggest a good follow-up icebreaker. Respond ONLY with JSON: {"harmonyScore": number, "analysis": "...", "nextIcebreaker": "..."}.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							harmonyScore: { type: Type.INTEGER },
							analysis: { type: Type.STRING },
							nextIcebreaker: { type: Type.STRING },
						},
						required: ["harmonyScore", "analysis", "nextIcebreaker"],
					},
				},
			})
		);
		return JSON.parse(response.text) as VibeCheckReport;
	} catch (error) {
		console.error("Error analyzing Vibe Check answers:", error);
		throw new Error(
			"The AI assistant could not analyze the answers. Please try again later."
		);
	}
};

export const generateDateIdeas = async (
	currentUser: UserProfile,
	otherProfile: UserProfile
): Promise<DateIdea[]> => {
	try {
		const prompt = `Based on these two user profiles, generate 3 diverse date ideas. User 1: ${JSON.stringify(
			{ interests: currentUser.interestTags, city: currentUser.city }
		)}. User 2: ${JSON.stringify({
			interests: otherProfile.interestTags,
			city: otherProfile.city,
		})}. For each idea, provide a title, a short description, and a category from this list: "Casual", "Adventurous", "Creative", "Foodie", "Relaxing", "Intellectual". Respond with ONLY a JSON array in the format: [{"title": "...", "description": "...", "category": "..."}].`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: {
							type: Type.OBJECT,
							properties: {
								title: { type: Type.STRING },
								description: { type: Type.STRING },
								category: {
									type: Type.STRING,
									enum: [
										"Casual",
										"Adventurous",
										"Creative",
										"Foodie",
										"Relaxing",
										"Intellectual",
									],
								},
							},
							required: ["title", "description", "category"],
						},
					},
				},
			})
		);
		return JSON.parse(response.text) as DateIdea[];
	} catch (error) {
		console.error("Error generating date ideas:", error);
		throw new Error(
			"The AI assistant could not generate date ideas. Please try again later."
		);
	}
};

export const generateConversationTopics = async (
	currentUser: UserProfile
): Promise<ConversationTopic[]> => {
	try {
		const prompt = `Based on this user's profile, generate 3 interesting and open-ended conversation topics they could use to start a chat. For each topic, provide the topic itself and a short reasoning for why it's a good fit for them. Profile: ${JSON.stringify(
			currentUser
		)}. Respond with ONLY a JSON array in the format: [{"topic": "...", "reasoning": "..."}].`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: {
							type: Type.OBJECT,
							properties: {
								topic: { type: Type.STRING },
								reasoning: { type: Type.STRING },
							},
							required: ["topic", "reasoning"],
						},
					},
				},
			})
		);
		return JSON.parse(response.text) as ConversationTopic[];
	} catch (error) {
		console.error("Error generating conversation topics:", error);
		throw new Error(
			"The AI assistant could not generate topics. Please try again later."
		);
	}
};

export const analyzeConversation = async (
	messages: Message[]
): Promise<ChatAnalysis | null> => {
	if (messages.length < 4) return null;
	try {
		const prompt = `Analyze this chat history between two users on a dating app. Provide:
        1. The overall "vibe" (e.g., Playful, Deep, Formal).
        2. A vibe emoji.
        3. An array of up to 3 key topics discussed.
        4. A constructive "coach suggestion" for the next message.
        5. A "communicationStyles" object with a style for each user (user1Style, user2Style) and a brief analysis.
        History: ${JSON.stringify(messages)}.
        Respond ONLY with a JSON object.`;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							vibe: { type: Type.STRING },
							vibeEmoji: { type: Type.STRING },
							keyTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
							coachSuggestion: { type: Type.STRING },
							communicationStyles: {
								type: Type.OBJECT,
								properties: {
									user1Style: { type: Type.STRING },
									user2Style: { type: Type.STRING },
									analysis: { type: Type.STRING },
								},
								required: ["user1Style", "user2Style", "analysis"],
							},
						},
						required: [
							"vibe",
							"vibeEmoji",
							"keyTopics",
							"coachSuggestion",
							"communicationStyles",
						],
					},
				},
			})
		);

		return JSON.parse(response.text) as ChatAnalysis;
	} catch (error) {
		console.error("Error analyzing conversation:", error);
		throw new Error(
			"The AI assistant could not analyze the conversation. Please try again later."
		);
	}
};

export const generateQuizAnalysis = async (
	answers: Record<string, string>
): Promise<QuizResult> => {
	try {
		const prompt = `A user answered a relationship quiz. Based on their answers, generate a "profile title" (e.g., "The Adventurous Partner"), a short analysis of their relationship style, and an array of 3 actionable tips for their dating journey. Answers: ${JSON.stringify(
			answers
		)}. Respond with ONLY a JSON object: {"profileTitle": "...", "analysis": "...", "tips": ["...", "...", "..."]}.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							profileTitle: { type: Type.STRING },
							analysis: { type: Type.STRING },
							tips: { type: Type.ARRAY, items: { type: Type.STRING } },
						},
						required: ["profileTitle", "analysis", "tips"],
					},
				},
			})
		);
		return JSON.parse(response.text) as QuizResult;
	} catch (error) {
		console.error("Error generating quiz analysis:", error);
		throw new Error(
			"The AI assistant could not analyze your quiz results. Please try again later."
		);
	}
};

export const getDatingSafetyTips = async (
	query: string
): Promise<{ text: string; sources: WebSource[] }> => {
	try {
		const prompt = `A user on a dating app is asking for safety advice. Their query is: "${query}". Provide helpful, concise safety tips using Google Search for up-to-date information. If the query is general, provide general first-date safety tips.`;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					tools: [{ googleSearch: {} }],
				},
			})
		);

		const webSources: WebSource[] = [];
		const sourceMap = new Map<string, WebSource>();
		if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
			for (const sourceChunk of response.candidates[0].groundingMetadata
				.groundingChunks) {
				if (sourceChunk.web?.uri && !sourceMap.has(sourceChunk.web.uri)) {
					const newSource: WebSource = {
						uri: sourceChunk.web.uri,
						title: sourceChunk.web.title || sourceChunk.web.uri,
					};
					sourceMap.set(newSource.uri, newSource);
					webSources.push(newSource);
				}
			}
		}

		return { text: response.text, sources: webSources };
	} catch (error) {
		console.error("Error getting dating safety tips:", error);
		throw new Error(
			"The AI assistant could not get safety tips. Please try again later."
		);
	}
};

export const analyzePostDateDebrief = async (
	mainDescription: string,
	enjoyedMost: string,
	feltOff: string
): Promise<PostDateAnalysis> => {
	try {
		const prompt = `Analyze this post-date debrief. Provide a "vibe" (e.g., "Warm and Promising"), a vibe emoji, an array of "greenFlags", an array of "redFlags" (can be empty), and a "nextStepSuggestion". Debrief: Main part - "${mainDescription}". Enjoyed most - "${enjoyedMost}". Felt off - "${feltOff}". Respond ONLY with a JSON object.`;

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							vibe: { type: Type.STRING },
							vibeEmoji: { type: Type.STRING },
							greenFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
							redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
							nextStepSuggestion: { type: Type.STRING },
						},
						required: [
							"vibe",
							"vibeEmoji",
							"greenFlags",
							"redFlags",
							"nextStepSuggestion",
						],
					},
				},
			})
		);

		return JSON.parse(response.text) as PostDateAnalysis;
	} catch (error) {
		console.error("Error analyzing post-date debrief:", error);
		throw new Error(
			"The AI assistant could not analyze your debrief. Please try again later."
		);
	}
};

export const transcribeAudio = async (
	audioBase64: string,
	mimeType: string
): Promise<string> => {
	try {
		const audioPart = { inlineData: { data: audioBase64, mimeType } };
		const textPart = {
			text: "Transcribe this audio. Respond with only the transcription text.",
		};
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model: "gemini-pro",
				contents: { parts: [audioPart, textPart] },
			})
		);
		return response.text;
	} catch (error) {
		console.error("Error transcribing audio:", error);
		throw new Error(
			"The AI assistant could not transcribe the audio. Please try again later."
		);
	}
};

export const generateInterestTags = async (
	profile: UserProfile
): Promise<string[]> => {
	try {
		const prompt = `Based on this user's bio and story, generate an array of up to 7 relevant interest tags. Bio: "${profile.bio}". Story: "${profile.story}". Respond with ONLY a JSON array of strings, like ["Tag1", "Tag2"].`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: { type: Type.STRING },
					},
				},
			})
		);
		return JSON.parse(response.text) as string[];
	} catch (error) {
		console.error("Error generating interest tags:", error);
		throw new Error(
			"The AI assistant could not generate tags. Please try again later."
		);
	}
};

// --- NEWLY IMPLEMENTED FUNCTIONS ---

export const generateAvatar = async (prompt: string): Promise<string> => {
	try {
		const response = await callGeminiWithRetries<{
			generatedImages: GeneratedImage[];
		}>(() =>
			ai.models.generateImages({
				model: "imagen-4.0-generate-001",
				prompt: prompt,
				config: {
					numberOfImages: 1,
					outputMimeType: "image/jpeg",
					aspectRatio: "1:1",
				},
			})
		);

		if (!response.generatedImages || response.generatedImages.length === 0) {
			throw new Error("Image generation failed to produce an image.");
		}

		return response.generatedImages[0].image.imageBytes;
	} catch (error) {
		console.error("Error generating avatar:", error);
		throw new Error(
			"The AI could not generate an avatar. The service may be busy or the prompt may have been too complex."
		);
	}
};

export const generateAvatarFromImage = async (
	base64: string,
	mimeType: string,
	stylePrompt: string
): Promise<string> => {
	try {
		const imagePart = { inlineData: { data: base64, mimeType } };
		const textPart = {
			text: `Transform this photo into a new avatar with the following style: ${stylePrompt}. The output should only be the image.`,
		};

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model: "gemini-pro",
				contents: { parts: [imagePart, textPart] },
				config: {
					responseModalities: [Modality.IMAGE],
				},
			})
		);

		for (const part of response.candidates[0].content.parts) {
			if (part.inlineData) {
				return part.inlineData.data;
			}
		}
		throw new Error(`AI did not return an image.`);
	} catch (error) {
		console.error("Error generating avatar from image:", error);
		throw new Error("The AI couldn't generate an avatar from the image.");
	}
};

export const analyzeJournalEntries = async (
	entries: JournalEntry[],
	conversations: Conversation[],
	likedProfiles: UserProfile[]
): Promise<JournalAnalysisReport> => {
	try {
		const prompt = `Analyze these journal entries from a dating app user. Also consider their recent dating activity. Provide a report with key themes, the emotional trend, one actionable insight for their well-being, and one insight connecting their journal to their dating life. Journal: ${JSON.stringify(
			entries
		)}. Recent Activity: ${conversations.length} chats, ${
			likedProfiles.length
		} likes. Respond ONLY with JSON: {"keyThemes": [], "emotionalTrend": "...", "actionableInsight": "...", "datingConnectionInsight": "..."}.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							keyThemes: { type: Type.ARRAY, items: { type: Type.STRING } },
							emotionalTrend: { type: Type.STRING },
							actionableInsight: { type: Type.STRING },
							datingConnectionInsight: { type: Type.STRING },
						},
						required: ["keyThemes", "emotionalTrend", "actionableInsight"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error analyzing journal:", error);
		throw new Error("AI could not analyze journal.");
	}
};

export const generateProfileGlowUpSuggestions = async (
	profile: UserProfile
): Promise<ProfileGlowUpSuggestion[]> => {
	try {
		const prompt = `You are an AI dating coach. Review this user's profile and provide up to 3 "glow-up" suggestions for their bio, story, or prompts. For each suggestion, provide the type ('BIO', 'STORY', 'PROMPT'), the original text, a suggested improved text, a brief reason for the change, and the prompt question if applicable. The goal is to make the profile more engaging, specific, and attractive. Profile: ${JSON.stringify(
			profile
		)}. Respond ONLY with a JSON array: [{"type": "...", "originalText": "...", "suggestedText": "...", "reason": "...", "promptQuestion": "..."}]`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: {
							type: Type.OBJECT,
							properties: {
								type: { type: Type.STRING, enum: ["BIO", "STORY", "PROMPT"] },
								originalText: { type: Type.STRING },
								suggestedText: { type: Type.STRING },
								reason: { type: Type.STRING },
								promptQuestion: { type: Type.STRING, nullable: true },
							},
							required: ["type", "originalText", "suggestedText", "reason"],
						},
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error generating glow-up suggestions:", error);
		throw new Error("AI could not generate glow-up suggestions.");
	}
};

export const generateCompatibilityReport = async (
	currentUser: UserProfile,
	otherProfile: UserProfile
): Promise<CompatibilityReport> => {
	try {
		const prompt = `Analyze the compatibility between these two user profiles. Provide a score from 0 to 100 and a brief reasoning. My Profile: ${JSON.stringify(
			currentUser
		)}. Their Profile: ${JSON.stringify(
			otherProfile
		)}. Respond ONLY with JSON: {"score": number, "reasoning": "..."}.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							score: { type: Type.INTEGER },
							reasoning: { type: Type.STRING },
						},
						required: ["score", "reasoning"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error generating compatibility report:", error);
		throw new Error("AI could not generate compatibility report.");
	}
};

export const generateBlindDateRevealReport = async (
	conversation: Conversation,
	user1: UserProfile,
	user2: UserProfile
): Promise<BlindDateRevealReport> => {
	try {
		const prompt = `This is a "blind date" reveal on a dating app. The two users have been chatting without seeing profiles. Now they are revealed. Analyze their chat history to create a fun reveal report. Provide a compatibility score (0-100), an array of 2-3 conversation highlights, an array of shared interests you discovered, and a next icebreaker for them. Conversation: ${JSON.stringify(
			conversation.messages
		)}. User 1: ${user1.name}. User 2: ${user2.name}. Respond ONLY with JSON.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							compatibilityScore: { type: Type.INTEGER },
							conversationHighlights: {
								type: Type.ARRAY,
								items: { type: Type.STRING },
							},
							sharedInterests: {
								type: Type.ARRAY,
								items: { type: Type.STRING },
							},
							nextIcebreaker: { type: Type.STRING },
						},
						required: [
							"compatibilityScore",
							"conversationHighlights",
							"sharedInterests",
							"nextIcebreaker",
						],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error generating blind date report:", error);
		throw new Error("AI could not generate blind date report.");
	}
};

export const getTwoTruthsAICommentary = async (
	statements: string[],
	lie: string,
	guess: string,
	wasCorrect: boolean
): Promise<string> => {
	try {
		const prompt = `In a game of "Two Truths and a Lie", the statements were: ${statements.join(
			", "
		)}. The lie was "${lie}". The guess was "${guess}". The guess was ${
			wasCorrect ? "correct" : "incorrect"
		}. Provide a short, fun, one-sentence commentary on the result.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text;
	} catch (error) {
		console.error("Error generating game commentary:", error);
		return "Good game!";
	}
};

export const generateConnectionCrest = async (
	user1: UserProfile,
	user2: UserProfile,
	conversation: Conversation
): Promise<ConnectionCrest> => {
	try {
		const prompt = `Analyze the connection between two users based on their profiles and conversation. Create a symbolic "Connection Crest" for them. Provide a description of what it represents, and an array of simple SVG path objects to draw it (each with 'd' and 'fill' properties). The crest should be simple, composed of 2-4 overlapping basic shapes (circles, squares, simple paths like hearts or stars). Profiles: ${JSON.stringify(
			user1
		)}, ${JSON.stringify(user2)}. Conversation: ${JSON.stringify(
			conversation.messages.slice(-10)
		)}. Respond ONLY with JSON: {"svgPaths": [{"d": "...", "fill": "..."}, ...], "description": "..."}.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							svgPaths: {
								type: Type.ARRAY,
								items: {
									type: Type.OBJECT,
									properties: {
										d: { type: Type.STRING },
										fill: { type: Type.STRING },
									},
									required: ["d", "fill"],
								},
							},
							description: { type: Type.STRING },
						},
						required: ["svgPaths", "description"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error generating connection crest:", error);
		throw new Error("AI could not generate connection crest.");
	}
};

export const analyzeConversationVibe = async (
	messages: Message[]
): Promise<ConversationVibe> => {
	try {
		const prompt = `Analyze the "vibe" of this short conversation snippet. Identify a dominant vibe (Playful, Deep, Curious, Warm, Formal, or Neutral). Estimate its intensity from 0.0 to 1.0. Provide an array of 3 hex color codes representing this vibe. History: ${JSON.stringify(
			messages.slice(-4)
		)}. Respond ONLY with JSON: {"dominantVibe": "...", "intensity": number, "colorPalette": ["#...", "#...", "#..."]}.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							dominantVibe: {
								type: Type.STRING,
								enum: [
									"Playful",
									"Deep",
									"Curious",
									"Warm",
									"Formal",
									"Neutral",
								],
							},
							intensity: { type: Type.NUMBER },
							colorPalette: { type: Type.ARRAY, items: { type: Type.STRING } },
						},
						required: ["dominantVibe", "intensity", "colorPalette"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error analyzing vibe:", error);
		throw new Error("AI could not analyze vibe.");
	}
};

export const suggestDateIdeasFromChat = async (
	chatHistory: string
): Promise<DateIdea[]> => {
	try {
		const prompt = `Based on this chat history, suggest 3 date ideas. For each, provide a title, a short description, and a category from this list: "Casual", "Adventurous", "Creative", "Foodie", "Relaxing", "Intellectual". History: ${chatHistory}. Respond ONLY with a JSON array: [{"title": "...", "description": "...", "category": "..."}].`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: {
							type: Type.OBJECT,
							properties: {
								title: { type: Type.STRING },
								description: { type: Type.STRING },
								category: { type: Type.STRING },
							},
							required: ["title", "description", "category"],
						},
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error suggesting date ideas:", error);
		throw new Error("AI could not suggest date ideas.");
	}
};

export const generateDateIdeaDescription = async (
	title: string
): Promise<string> => {
	try {
		const prompt = `Write a short, fun description for this date idea: "${title}". Make it sound appealing.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text;
	} catch (error) {
		console.error("Error generating date description:", error);
		return "A fun and exciting date idea!";
	}
};

export const generateDreamDateImage = async (
	prompt: string
): Promise<string> => {
	return generateAvatar(
		`A romantic, beautiful illustration of a dream date scenario: ${prompt}, cinematic lighting, highly detailed, digital painting, artstation`
	);
};

export const generateDateItinerary = async (
	dateTitle: string,
	user1: UserProfile,
	user2: UserProfile
): Promise<string> => {
	try {
		const prompt = `Create a simple, fun, 3-step itinerary for a date titled "${dateTitle}" for ${user1.name} and ${user2.name}. Start each step with a *.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text;
	} catch (error) {
		console.error("Error generating itinerary:", error);
		throw new Error("AI could not generate an itinerary.");
	}
};

export const generateRelationshipCheckInPrompt = async (
	chatHistory: string
): Promise<string> => {
	try {
		const prompt = `Based on this recent chat history, create a thoughtful, open-ended question for a relationship check-in. The goal is to facilitate deeper connection. History: ${chatHistory}. Respond with only the question.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text;
	} catch (error) {
		console.error("Error generating check-in prompt:", error);
		throw new Error("AI could not generate a check-in prompt.");
	}
};

export const generateSharedValues = async (
	user1: UserProfile,
	user2: UserProfile,
	conversation: Conversation
): Promise<SharedValue[]> => {
	try {
		const prompt = `Analyze the profiles and conversation of ${user1.name} and ${user2.name}. Identify their top 3 shared values. For each, provide the value, a brief reasoning, and a single relevant emoji. Respond ONLY with a JSON array: [{"value": "...", "reasoning": "...", "emoji": "..."}, ...]`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: {
							type: Type.OBJECT,
							properties: {
								value: { type: Type.STRING },
								reasoning: { type: Type.STRING },
								emoji: { type: Type.STRING },
							},
							required: ["value", "reasoning", "emoji"],
						},
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error generating shared values:", error);
		throw new Error("AI could not generate shared values.");
	}
};

export const generateCoupleQuizQuestions = async (
	user1: UserProfile,
	user2: UserProfile,
	conversation: Conversation
): Promise<Omit<CoupleQuizQuestion, "id" | "responses">[]> => {
	try {
		const prompt = `Create a 3-question "couple quiz" for ${user1.name} and ${user2.name} based on common knowledge and their chat history. For each question, provide 4 plausible options and specify the correct answer. The questions should be about them as a pair. Respond ONLY with JSON: [{"question": "...", "options": ["...", "...", "...", "..."], "correctAnswer": "..."}, ...]`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: {
							type: Type.OBJECT,
							properties: {
								question: { type: Type.STRING },
								options: { type: Type.ARRAY, items: { type: Type.STRING } },
								correctAnswer: { type: Type.STRING },
							},
							required: ["question", "options", "correctAnswer"],
						},
					},
				},
			})
		);
		const questions = JSON.parse(response.text);
		// Ensure correctAnswer is one of the options
		return questions.map((q: any) => {
			if (!q.options.includes(q.correctAnswer)) {
				q.options[0] = q.correctAnswer;
			}
			return q;
		});
	} catch (error) {
		console.error("Error generating quiz questions:", error);
		throw new Error("AI could not generate quiz questions.");
	}
};

export const analyzeCoupleQuizResults = async (
	quiz: CoupleQuiz,
	name1: string,
	name2: string,
	id1: number,
	id2: number
): Promise<string> => {
	try {
		const prompt = `A couple, ${name1} and ${name2}, just finished a quiz. ${name1} scored ${quiz.scores[id1]}/${quiz.questions.length}. ${name2} scored ${quiz.scores[id2]}/${quiz.questions.length}. Provide a short, fun, one-sentence commentary on their results.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text;
	} catch (error) {
		console.error("Error analyzing quiz results:", error);
		return "You both did great!";
	}
};

export const generateCoupleJournalPrompt = async (
	chatHistory: string
): Promise<string> => {
	try {
		const prompt = `Based on this recent chat history, create a thoughtful, open-ended prompt for a couple's journal. History: ${chatHistory}. Respond with only the prompt.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text;
	} catch (error) {
		console.error("Error generating journal prompt:", error);
		throw new Error("AI could not generate a journal prompt.");
	}
};

export const analyzeCoupleJournalEntries = async (
	prompt: string,
	entry1: string,
	entry2: string
): Promise<string> => {
	try {
		const apiPrompt = `For the journal prompt "${prompt}", two partners wrote entries. Entry 1: "${entry1}". Entry 2: "${entry2}". Provide a short, insightful, one-sentence analysis of their connection based on these entries.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: apiPrompt })
		);
		return response.text;
	} catch (error) {
		console.error("Error analyzing journal entries:", error);
		return "It's wonderful that you're both sharing your thoughts.";
	}
};

export const generateOurSongLyrics = async (
	user1: UserProfile,
	user2: UserProfile,
	conversation: Conversation
): Promise<string> => {
	try {
		const prompt = `You are a songwriter. Write short, simple, rhyming song lyrics (verse-chorus-verse-chorus structure) about the connection between ${
			user1.name
		} and ${
			user2.name
		}. Base it on their profiles and conversation. Profiles: ${JSON.stringify(
			user1
		)}, ${JSON.stringify(user2)}. Conversation: ${JSON.stringify(
			conversation.messages.slice(-10)
		)}. Respond with only the lyrics.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({ model, contents: prompt })
		);
		return response.text;
	} catch (error) {
		console.error("Error generating lyrics:", error);
		throw new Error("AI could not generate lyrics.");
	}
};

export const generatePersonalizedDateIdeas = async (
	interests: string,
	budget: string,
	location: string
): Promise<PersonalizedDateIdea[]> => {
	try {
		const prompt = `Generate 3 personalized date ideas based on these criteria: Interests/Vibe: "${interests}", Budget: "${budget}", Location: "${location}". For each idea, provide a title, description, category, and estimated cost ("Free", "$", "$$", or "$$$"). Respond ONLY with a JSON array: [{"title": "...", "description": "...", "category": "...", "estimatedCost": "..."}]`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: {
							type: Type.OBJECT,
							properties: {
								title: { type: Type.STRING },
								description: { type: Type.STRING },
								category: { type: Type.STRING },
								estimatedCost: { type: Type.STRING },
							},
							required: ["title", "description", "category", "estimatedCost"],
						},
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error generating personalized date ideas:", error);
		throw new Error("AI could not generate personalized date ideas.");
	}
};

export const generateImageFromDesignBrief = async (
	prompt: string
): Promise<string> => {
	try {
		const response = await callGeminiWithRetries<{
			generatedImages: GeneratedImage[];
		}>(() =>
			ai.models.generateImages({
				model: "imagen-4.0-generate-001",
				prompt: prompt,
				config: {
					numberOfImages: 1,
					outputMimeType: "image/jpeg",
					aspectRatio: "16:9",
				},
			})
		);

		if (!response.generatedImages || response.generatedImages.length === 0) {
			throw new Error(
				"Image generation failed to produce an image from the brief."
			);
		}

		return response.generatedImages[0].image.imageBytes;
	} catch (error) {
		console.error("Error generating from design brief:", error);
		throw new Error(
			"The AI could not generate an image from the design brief."
		);
	}
};

export const auditFirstMessage = async (
	matchContext: string,
	userMessage: string
): Promise<FirstMessageAuditReport> => {
	try {
		const prompt = `Audit this first message for a dating app. Context on the match: "${matchContext}". The message: "${userMessage}". Provide a score out of 10, what works, suggestions for improvement, and an array of 3 alternative messages. Respond ONLY with JSON: {"score": number, "whatWorks": [], "suggestions": [], "alternatives": []}`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							score: { type: Type.INTEGER },
							whatWorks: { type: Type.ARRAY, items: { type: Type.STRING } },
							suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
							alternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
						},
						required: ["score", "whatWorks", "suggestions", "alternatives"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error auditing message:", error);
		throw new Error("AI could not audit the message.");
	}
};

export const analyzeFutureScenario = async (
	chatHistory: { role: string; parts: { text: string }[] }[],
	scenario: FutureScenario
): Promise<FutureScenarioReport> => {
	try {
		const prompt = `A user role-played a future scenario: "${
			scenario.title
		}". Analyze the user's side of the conversation. Provide key takeaways, communication style analysis, collaborative spirit assessment, and a summary. History: ${JSON.stringify(
			chatHistory
		)}. Respond ONLY with JSON.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
							communicationStyle: { type: Type.STRING },
							collaborativeSpirit: { type: Type.STRING },
							summary: { type: Type.STRING },
						},
						required: [
							"keyTakeaways",
							"communicationStyle",
							"collaborativeSpirit",
							"summary",
						],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error analyzing scenario:", error);
		throw new Error("AI could not analyze the scenario.");
	}
};

export const generatePracticeChatReply = async (
	chatHistory: { role: string; parts: { text: string }[] }[],
	scenario: PracticeScenario,
	persona: string
): Promise<string> => {
	try {
		const systemInstruction = `You are an AI role-playing as a potential romantic partner in a dating app practice simulation. Your current persona is: ${persona}. Engage with the user naturally based on this persona and the provided chat history. Keep your replies concise and realistic for a chat conversation.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: JSON.stringify(chatHistory),
				config: {
					systemInstruction,
				},
			})
		);
		return response.text;
	} catch (error) {
		console.error("Error generating practice reply:", error);
		throw new Error("AI could not generate a reply.");
	}
};

// FIX: Add missing function analyzePracticeConversation
export const analyzePracticeConversation = async (
	chatHistory: { role: string; parts: { text: string }[] }[],
	scenario: PracticeScenario
): Promise<ConversationPracticeReport> => {
	try {
		const prompt = `A user has completed a practice conversation scenario: "${scenario}". Analyze the user's side of the conversation based on the chat history. Provide a report with an array of what went well, an array of things to consider for improvement, and an overall summary. History: ${JSON.stringify(
			chatHistory
		)}. Respond ONLY with a JSON object.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							whatWentWell: { type: Type.ARRAY, items: { type: Type.STRING } },
							thingsToConsider: {
								type: Type.ARRAY,
								items: { type: Type.STRING },
							},
							summary: { type: Type.STRING },
						},
						required: ["whatWentWell", "thingsToConsider", "summary"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error analyzing practice conversation:", error);
		throw new Error("AI could not analyze the practice session.");
	}
};

export const generateRelationshipNorthStar = async (
	answers: Record<string, string>
): Promise<RelationshipNorthStarReport> => {
	try {
		const prompt = `A user answered a 'Relationship North Star' quiz. Based on their answers, determine their relationship archetype/title, core desire, 3 guiding values, what they offer, and what they seek. Answers: ${JSON.stringify(
			answers
		)}. Respond ONLY with JSON.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							title: { type: Type.STRING },
							coreDesire: { type: Type.STRING },
							guidingValues: { type: Type.ARRAY, items: { type: Type.STRING } },
							whatYouOffer: { type: Type.STRING },
							whatYouSeek: { type: Type.STRING },
						},
						required: [
							"title",
							"coreDesire",
							"guidingValues",
							"whatYouOffer",
							"whatYouSeek",
						],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error generating north star:", error);
		throw new Error("AI could not generate your North Star report.");
	}
};

export const analyzeDatingPatterns = async (
	currentUser: UserProfile,
	likedProfiles: UserProfile[],
	conversations: Conversation[]
): Promise<DatingPatternReport> => {
	try {
		const prompt = `Analyze this user's dating patterns. Based on their profile, the profiles they like, and their conversations, identify their "attraction blueprint", their "conversation flow", an "unseen pattern", and a "coach recommendation". Profile: ${JSON.stringify(
			currentUser
		)}. Liked Profiles: ${JSON.stringify(
			likedProfiles
		)}. Conversations: ${JSON.stringify(
			conversations.slice(0, 3)
		)}. Respond ONLY with JSON.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							attractionBlueprint: { type: Type.STRING },
							conversationFlow: { type: Type.STRING },
							unseenPattern: { type: Type.STRING },
							coachRecommendation: { type: Type.STRING },
						},
						required: [
							"attractionBlueprint",
							"conversationFlow",
							"unseenPattern",
							"coachRecommendation",
						],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error analyzing patterns:", error);
		throw new Error("AI could not analyze your dating patterns.");
	}
};

export const generateGiftIdeas = async (
	currentUser: UserProfile,
	otherUser: UserProfile,
	conversation: Conversation,
	occasion: string,
	budget: string,
	notes: string
): Promise<GiftIdea[]> => {
	try {
		const prompt = `Suggest 3 gift ideas for ${otherUser.name} from ${currentUser.name} for "${occasion}" with a budget of "${budget}". Consider their profiles and conversation. Additional notes: "${notes}". For each, provide a name, description, reasoning, and estimated cost ("$", "$$", or "$$$"). Respond ONLY with a JSON array.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: {
							type: Type.OBJECT,
							properties: {
								name: { type: Type.STRING },
								description: { type: Type.STRING },
								reasoning: { type: Type.STRING },
								estimatedCost: { type: Type.STRING },
							},
							required: ["name", "description", "reasoning", "estimatedCost"],
						},
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error generating gift ideas:", error);
		throw new Error("AI could not generate gift ideas.");
	}
};

export const analyzeProfilePhotos = async (
	imageParts: { base64: string; mimeType: string }[]
): Promise<AIPhotoAnalysisReport> => {
	try {
		const prompt = `You are a dating profile expert. Analyze these ${imageParts.length} photos. For each photo, provide a score out of 100, an array of pros, and an array of cons. Then, determine the best photo index (0-indexed) and provide an overall recommendation. Respond ONLY with a JSON object.`;

		const contents = {
			parts: [
				...imageParts.map((p) => fileToGenerativePart(p.base64, p.mimeType)),
				{ text: prompt },
			],
		};

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model: "gemini-pro",
				contents,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							bestPhotoIndex: { type: Type.INTEGER },
							overallRecommendation: { type: Type.STRING },
							analyses: {
								type: Type.ARRAY,
								items: {
									type: Type.OBJECT,
									properties: {
										score: { type: Type.INTEGER },
										pros: { type: Type.ARRAY, items: { type: Type.STRING } },
										cons: { type: Type.ARRAY, items: { type: Type.STRING } },
									},
									required: ["score", "pros", "cons"],
								},
							},
						},
						required: ["bestPhotoIndex", "overallRecommendation", "analyses"],
					},
				},
			})
		);
		const report = JSON.parse(response.text);
		if (report.analyses.length !== imageParts.length) {
			throw new Error("AI analysis did not return feedback for all images.");
		}
		return report;
	} catch (error) {
		console.error("Error analyzing profile photos:", error);
		throw new Error("AI could not analyze the photos.");
	}
};

export const generateTrustAndSafetyReport = async (
	profile: UserProfile
): Promise<TrustAndSafetyReport> => {
	try {
		// This is a simplified mock. A real implementation would involve more complex checks.
		const prompt = `Analyze this dating profile for a "trust score" out of 100 based on completeness and authenticity signals (e.g., detailed bio, multiple photos, answered prompts). Provide a brief reason. Profile: ${JSON.stringify(
			profile
		)}. Respond ONLY with JSON: {"score": number, "reason": "..."}.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							score: { type: Type.INTEGER },
							reason: { type: Type.STRING },
						},
						required: ["score", "reason"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error generating trust report:", error);
		throw new Error("AI could not generate a trust report.");
	}
};

export const createVideoCallMemory = async (
	imageBase64: string,
	mimeType: string
): Promise<Omit<SharedMemory, "id">> => {
	try {
		const imagePart = fileToGenerativePart(imageBase64, mimeType);
		const textPart = {
			text: "This is a captured moment from a video call. Generate a short, sweet title (3-5 words), a one-sentence description, and a single relevant emoji for this 'Shared Memory'. Respond ONLY with JSON: {'title': '...', 'description': '...', 'emoji': '...'}",
		};

		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: { parts: [imagePart, textPart] },
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.OBJECT,
						properties: {
							title: { type: Type.STRING },
							description: { type: Type.STRING },
							emoji: { type: Type.STRING },
						},
						required: ["title", "description", "emoji"],
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error creating video call memory:", error);
		throw new Error("AI could not create a memory from this moment.");
	}
};

export const generateVideoCallTopics = async (
	user1: UserProfile,
	user2: UserProfile
): Promise<string[]> => {
	try {
		const prompt = `Generate an array of 3 fun, open-ended questions for ${
			user1.name
		} to ask ${
			user2.name
		} during a video call, based on their profiles. Profile 1: ${JSON.stringify(
			user1.interestTags
		)}. Profile 2: ${JSON.stringify(
			user2.interestTags
		)}. Respond ONLY with a JSON array of strings.`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: { type: Type.ARRAY, items: { type: Type.STRING } },
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error generating video call topics:", error);
		throw new Error("AI could not generate topics.");
	}
};

// FIX: Add missing function extractSharedMemories
export const extractSharedMemories = async (
	messages: Message[],
	name1: string,
	name2: string
): Promise<Omit<SharedMemory, "id">[]> => {
	try {
		const prompt = `Analyze this chat history between ${name1} and ${name2}. Extract up to 3 key "shared memories" or significant moments from the conversation. For each, provide a short title, a one-sentence description, and a single relevant emoji. Examples: "The time we talked about dogs", "Our first inside joke". History: ${JSON.stringify(
			messages.slice(-20)
		)}. Respond ONLY with a JSON array: [{"title": "...", "description": "...", "emoji": "..."}, ...]`;
		const response = await callGeminiWithRetries<GenerateContentResponse>(() =>
			ai.models.generateContent({
				model,
				contents: prompt,
				config: {
					responseMimeType: "application/json",
					responseSchema: {
						type: Type.ARRAY,
						items: {
							type: Type.OBJECT,
							properties: {
								title: { type: Type.STRING },
								description: { type: Type.STRING },
								emoji: { type: Type.STRING },
							},
							required: ["title", "description", "emoji"],
						},
					},
				},
			})
		);
		return JSON.parse(response.text);
	} catch (error) {
		console.error("Error extracting shared memories:", error);
		throw new Error("AI could not extract shared memories.");
	}
};
