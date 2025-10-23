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
	InitialAppData,
} from "../types";

async function callApi<T>(functionName: string, args: any[]): Promise<T> {
	try {
		const response = await fetch("/api/gemini", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ functionName, args }),
		});

		if (!response.ok) {
			const errorBody = await response.text();
			console.error(
				`API call for ${functionName} failed with status ${response.status}:`,
				errorBody
			);
			throw new Error(`API call failed: ${response.statusText}`);
		}

		return response.json();
	} catch (error) {
		console.error(`Error calling API for ${functionName}:`, error);
		throw error;
	}
}

export const generateAIContent = (
	type: AIGeneratorType,
	keywords: string
): Promise<string> => callApi("generateAIContent", [type, keywords]);
export const generateContentFromAudio = (
	type: AIGeneratorType,
	audioBase64: string,
	mimeType: string
): Promise<string> =>
	callApi("generateContentFromAudio", [type, audioBase64, mimeType]);
export const verifyUserProfile = (
	profilePhotos: { base64: string; mimeType: string }[],
	selfie: { base64: string; mimeType: string }
): Promise<{ isMatch: boolean; reason: string }> =>
	callApi("verifyUserProfile", [profilePhotos, selfie]);
export const generateAIContentFromImage = (
	base64Image: string,
	mimeType: string
): Promise<string> =>
	callApi("generateAIContentFromImage", [base64Image, mimeType]);
export const glowUpPhoto = (
	base64Image: string,
	mimeType: string
): Promise<string> => callApi("glowUpPhoto", [base64Image, mimeType]);
export const generateProfileSummary = (profile: UserProfile): Promise<string> =>
	callApi("generateProfileSummary", [profile]);
export const generatePartnerPreferences = (
	profile: UserProfile
): Promise<UserProfile["partnerPreferences"]> =>
	callApi("generatePartnerPreferences", [profile]);
export const generateProfileReview = (
	profile: UserProfile
): Promise<AIProfileReview> => callApi("generateProfileReview", [profile]);
export const generateIcebreakers = (
	currentUser: UserProfile,
	otherProfile: UserProfile
): Promise<string> =>
	callApi("generateIcebreakers", [currentUser, otherProfile]);
export const getDailyPicks = (
	currentUser: UserProfile,
	otherUsers: UserProfile[]
): Promise<number[]> => callApi("getDailyPicks", [currentUser, otherUsers]);
export const parseSearchQuery = (query: string): Promise<AIFilterCriteria> =>
	callApi("parseSearchQuery", [query]);
export const findBlindDateMatch = (
	currentUser: UserProfile,
	availableUsers: UserProfile[]
): Promise<{ matchId: number | null; introMessage: string }> =>
	callApi("findBlindDateMatch", [currentUser, availableUsers]);
export const getInitialAppData = (
	currentUser: UserProfile,
	conversations: Conversation[],
	otherUsers: UserProfile[]
): Promise<InitialAppData> =>
	callApi("getInitialAppData", [currentUser, conversations, otherUsers]);
export const explainMatch = (
	currentUser: UserProfile,
	otherProfile: UserProfile
): Promise<MatchExplanation> =>
	callApi("explainMatch", [currentUser, otherProfile]);
export const generateConnectionNudges = (
	conversations: Conversation[],
	allProfiles: UserProfile[],
	currentUser: UserProfile
): Promise<ConnectionNudge[]> =>
	callApi("generateConnectionNudges", [
		conversations,
		allProfiles,
		currentUser,
	]);
export const planDateWithConcierge = (
	idea: string,
	location: string,
	time: string
): Promise<DatePlan> =>
	callApi("planDateWithConcierge", [idea, location, time]);
export const generateWhatIfScenario = (
	currentUser: UserProfile,
	otherProfile: UserProfile,
	vibe: WhatIfVibe
): Promise<WhatIfScenario> =>
	callApi("generateWhatIfScenario", [currentUser, otherProfile, vibe]);
export const continueWhatIfStory = (
	existingStory: string,
	vibe: WhatIfVibe
): Promise<string> => callApi("continueWhatIfStory", [existingStory, vibe]);
export const playRPS = (
	userChoice: RPSChoice
): Promise<{ aiChoice: RPSChoice; result: RPSResult }> =>
	callApi("playRPS", [userChoice]);
export const generateGuessTheVibeScenario = (
	currentUser: UserProfile,
	otherUsers: UserProfile[]
): Promise<GuessTheVibeScenario> =>
	callApi("generateGuessTheVibeScenario", [currentUser, otherUsers]);
export const generateGuessThePromptScenario =
	(): Promise<GuessThePromptScenario> =>
		callApi("generateGuessThePromptScenario", []);
export const generateVibeWeaverScenario = (
	user1: UserProfile,
	user2: UserProfile,
	storyHistory: { user1Choice: string; user2Choice: string; story: string }[]
): Promise<VibeWeaverStorySegment> =>
	callApi("generateVibeWeaverScenario", [user1, user2, storyHistory]);
export const analyzeVibeWeaverResults = (
	user1: UserProfile,
	user2: UserProfile,
	choices: { user1Trait: string; user2Trait: string }[]
): Promise<VibeWeaverReport> =>
	callApi("analyzeVibeWeaverResults", [user1, user2, choices]);
export const generateCoupleComic = (
	currentUser: UserProfile,
	otherProfile: UserProfile,
	scenario: string
): Promise<string> =>
	callApi("generateCoupleComic", [currentUser, otherProfile, scenario]);
export const generatePeaceKeeperResponse = (
	whatHappened: string,
	whatIWantToSay: string
): Promise<PeaceKeeperReport> =>
	callApi("generatePeaceKeeperResponse", [whatHappened, whatIWantToSay]);
export const generatePeaceKeeperScenario = (): Promise<PeaceKeeperScenario> =>
	callApi("generatePeaceKeeperScenario", []);
export const analyzePeaceKeeperResponse = (
	scenario: string,
	harshMessage: string,
	userResponse: string
): Promise<PeaceKeeperAnalysis> =>
	callApi("analyzePeaceKeeperResponse", [scenario, harshMessage, userResponse]);
export const generateProfileVibe = (profile: UserProfile): Promise<string> =>
	callApi("generateProfileVibe", [profile]);
export const generateGoalEmoji = (goalTitle: string): Promise<string> =>
	callApi("generateGoalEmoji", [goalTitle]);
export const generateGoalSuggestions = (
	user1: UserProfile,
	user2: UserProfile,
	conversation: Conversation
): Promise<Omit<CoupleGoal, "id" | "isComplete" | "suggestedBy">[]> =>
	callApi("generateGoalSuggestions", [user1, user2, conversation]);
export const generateFakeProfile = (
	inspirationProfile: UserProfile
): Promise<FakeProfile> => callApi("generateFakeProfile", [inspirationProfile]);
export const generateWouldYouRatherQuestions = (
	user1: UserProfile,
	user2: UserProfile
): Promise<WouldYouRatherQuestion[]> =>
	callApi("generateWouldYouRatherQuestions", [user1, user2]);
export const analyzeWouldYouRatherAnswers = (
	user1: UserProfile,
	user2: UserProfile,
	questions: WouldYouRatherQuestion[],
	answers: { user: string; opponent: string }[]
): Promise<WouldYouRatherReport> =>
	callApi("analyzeWouldYouRatherAnswers", [user1, user2, questions, answers]);
export const generateTwoTruthsAndALie = (
	currentUser: UserProfile
): Promise<AITwoTruthsLie> =>
	callApi("generateTwoTruthsAndALie", [currentUser]);
export const generateChatReply = (messages: Message[]): Promise<string> =>
	callApi("generateChatReply", [messages]);
export const rewriteMessage = (
	messages: Message[],
	originalMessage: string,
	tone: string
): Promise<string> =>
	callApi("rewriteMessage", [messages, originalMessage, tone]);
export const generateReplyFromAudio = (
	messages: Message[],
	audioBase64: string,
	mimeType: string
): Promise<string> =>
	callApi("generateReplyFromAudio", [messages, audioBase64, mimeType]);
export const analyzeMessageForSafety = (
	message: string
): Promise<SafetyAnalysisReport> =>
	callApi("analyzeMessageForSafety", [message]);
export const getLiveChatCoachingTip = (
	messages: Message[]
): Promise<LiveCoachingTip> => callApi("getLiveChatCoachingTip", [messages]);
export const getProactiveDateSuggestion = (
	messages: Message[],
	currentUser: UserProfile,
	otherUser: UserProfile
): Promise<ProactiveDateSuggestion> =>
	callApi("getProactiveDateSuggestion", [messages, currentUser, otherUser]);
export const generateVibeCheckQuestion = (
	messages: Message[]
): Promise<{ question: string }> =>
	callApi("generateVibeCheckQuestion", [messages]);
export const analyzeVibeCheckAnswers = (
	question: string,
	answer1: string,
	answer2: string
): Promise<VibeCheckReport> =>
	callApi("analyzeVibeCheckAnswers", [question, answer1, answer2]);
export const generateDateIdeas = (
	currentUser: UserProfile,
	otherProfile: UserProfile
): Promise<DateIdea[]> =>
	callApi("generateDateIdeas", [currentUser, otherProfile]);
export const generateDateIdeaDescription = (title: string): Promise<string> =>
	callApi("generateDateIdeaDescription", [title]);
export const generateDreamDateImage = (prompt: string): Promise<string> =>
	callApi("generateDreamDateImage", [prompt]);
export const generateDateItinerary = (
	dateTitle: string,
	user1: UserProfile,
	user2: UserProfile
): Promise<string> =>
	callApi("generateDateItinerary", [dateTitle, user1, user2]);
export const generateRelationshipCheckInPrompt = (
	chatHistory: string
): Promise<string> =>
	callApi("generateRelationshipCheckInPrompt", [chatHistory]);
export const generateSharedValues = (
	user1: UserProfile,
	user2: UserProfile,
	conversation: Conversation
): Promise<SharedValue[]> =>
	callApi("generateSharedValues", [user1, user2, conversation]);
export const generateCoupleQuizQuestions = (
	user1: UserProfile,
	user2: UserProfile,
	conversation: Conversation
): Promise<Omit<CoupleQuizQuestion, "id" | "responses">[]> =>
	callApi("generateCoupleQuizQuestions", [user1, user2, conversation]);
export const analyzeCoupleQuizResults = (
	quiz: CoupleQuiz,
	name1: string,
	name2: string,
	id1: number,
	id2: number
): Promise<string> =>
	callApi("analyzeCoupleQuizResults", [quiz, name1, name2, id1, id2]);
export const generateCoupleJournalPrompt = (
	chatHistory: string
): Promise<string> => callApi("generateCoupleJournalPrompt", [chatHistory]);
export const analyzeCoupleJournalEntries = (
	prompt: string,
	entry1: string,
	entry2: string
): Promise<string> =>
	callApi("analyzeCoupleJournalEntries", [prompt, entry1, entry2]);
export const generateOurSongLyrics = (
	user1: UserProfile,
	user2: UserProfile,
	conversation: Conversation
): Promise<string> =>
	callApi("generateOurSongLyrics", [user1, user2, conversation]);
export const generatePersonalizedDateIdeas = (
	interests: string,
	budget: string,
	location: string
): Promise<PersonalizedDateIdea[]> =>
	callApi("generatePersonalizedDateIdeas", [interests, budget, location]);
export const generateImageFromDesignBrief = (prompt: string): Promise<string> =>
	callApi("generateImageFromDesignBrief", [prompt]);
export const auditFirstMessage = (
	matchContext: string,
	userMessage: string
): Promise<FirstMessageAuditReport> =>
	callApi("auditFirstMessage", [matchContext, userMessage]);
export const analyzeFutureScenario = (
	chatHistory: { role: string; parts: { text: string }[] }[],
	scenario: FutureScenario
): Promise<FutureScenarioReport> =>
	callApi("analyzeFutureScenario", [chatHistory, scenario]);
export const generatePracticeChatReply = (
	chatHistory: { role: string; parts: { text: string }[] }[],
	scenario: PracticeScenario,
	persona: string
): Promise<string> =>
	callApi("generatePracticeChatReply", [chatHistory, scenario, persona]);
export const analyzePracticeConversation = (
	chatHistory: { role: string; parts: { text: string }[] }[],
	scenario: PracticeScenario
): Promise<ConversationPracticeReport> =>
	callApi("analyzePracticeConversation", [chatHistory, scenario]);
export const generateRelationshipNorthStar = (
	answers: Record<string, string>
): Promise<RelationshipNorthStarReport> =>
	callApi("generateRelationshipNorthStar", [answers]);
export const analyzeDatingPatterns = (
	currentUser: UserProfile,
	likedProfiles: UserProfile[],
	conversations: Conversation[]
): Promise<DatingPatternReport> =>
	callApi("analyzeDatingPatterns", [currentUser, likedProfiles, conversations]);
export const generateGiftIdeas = (
	currentUser: UserProfile,
	otherUser: UserProfile,
	conversation: Conversation,
	occasion: string,
	budget: string,
	notes: string
): Promise<GiftIdea[]> =>
	callApi("generateGiftIdeas", [
		currentUser,
		otherUser,
		conversation,
		occasion,
		budget,
		notes,
	]);
export const analyzeProfilePhotos = (
	imageParts: { base64: string; mimeType: string }[]
): Promise<AIPhotoAnalysisReport> =>
	callApi("analyzeProfilePhotos", [imageParts]);
export const generateTrustAndSafetyReport = (
	profile: UserProfile
): Promise<TrustAndSafetyReport> =>
	callApi("generateTrustAndSafetyReport", [profile]);
export const createVideoCallMemory = (
	imageBase64: string,
	mimeType: string
): Promise<Omit<SharedMemory, "id">> =>
	callApi("createVideoCallMemory", [imageBase64, mimeType]);
export const generateVideoCallTopics = (
	user1: UserProfile,
	user2: UserProfile
): Promise<string[]> => callApi("generateVideoCallTopics", [user1, user2]);
export const extractSharedMemories = (
	messages: Message[],
	name1: string,
	name2: string
): Promise<Omit<SharedMemory, "id">[]> =>
	callApi("extractSharedMemories", [messages, name1, name2]);

export const analyzeJournalEntries = (
	entries: JournalEntry[],
	conversations: Conversation[],
	likedProfiles: UserProfile[]
): Promise<JournalAnalysisReport> =>
	callApi("analyzeJournalEntries", [entries, conversations, likedProfiles]);
export const generateCompatibilityReport = (
	currentUser: UserProfile,
	otherProfile: UserProfile
): Promise<CompatibilityReport> =>
	callApi("generateCompatibilityReport", [currentUser, otherProfile]);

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
