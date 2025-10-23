import { UserProfile, Conversation, JournalEntry, Prompt, DynamicBadgeType } from '../types';

export const otherUsers: UserProfile[] = [
  {
    id: 2,
    name: 'Rohan Verma',
    age: 30,
    city: 'Delhi',
    profession: 'Architect',
    religion: 'Hindu',
    height: "6'0\"",
    profilePicture: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=256&h=256&fit=crop',
    bio: 'Building dreams by day, exploring the city by night. I appreciate good design, strong coffee, and witty banter.',
    story: 'I believe life, like architecture, is about creating beautiful, functional spaces for connection. I\'m passionate about my work but even more so about building a life filled with shared experiences, laughter, and mutual support. Looking for a partner to co-design a future with.',
    photos: [
      { id: 4, url: 'https://images.unsplash.com/photo-1615109398623-88346a601842?q=80&w=512', caption: 'At a recent project site.' },
    ],
    prompts: [
        { id: 4, question: "I get way too excited about...", answer: "Finding a perfectly designed chair." },
    ],
    voiceProfileUrl: "https://storage.googleapis.com/aai-web-samples/speak_and_tell/rohan_audio.mp3",
    voiceProfileTranscription: "Hey, I'm Rohan. I'm an architect here in Delhi, and I'm really passionate about finding beauty in the structures all around us. When I'm not working, I love to explore old bookshops or find a quiet spot to listen to some jazz. I'm looking for someone who is kind, curious, and enjoys deep conversations. If that sounds like you, I'd love to hear from you.",
    partnerPreferences: { ageRange: '26-32', religion: 'Any', profession: 'Any' },
    interestTags: ['Architecture', 'Art', 'History', 'Jazz Music', 'Espresso'],
    points: 200,
    isVerified: false,
    presence: { status: 'online' },
  },
  {
    id: 3,
    name: 'Priya Patel',
    age: 27,
    city: 'Bangalore',
    profession: 'Doctor',
    religion: 'Jain',
    height: "5'6\"",
    profilePicture: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=256&h=256&fit=crop',
    bio: 'Healer with a love for the outdoors. When I\'m not at the hospital, I\'m probably on a trail somewhere. Seeking a kind soul for new adventures.',
    story: 'My profession is demanding, but it\'s also incredibly rewarding. It has taught me patience and empathy, qualities I value in others. I find my balance in nature, whether it\'s a challenging trek or a simple walk in the park. I\'m looking for a genuine connection with someone who is kind-hearted, has a positive outlook on life, and isn\'t afraid to get their shoes a little muddy.',
    photos: [
      { id: 5, url: 'https://images.unsplash.com/photo-1501555088652-021faa106b9b?q=80&w=512', caption: 'On top of the world!' },
    ],
    prompts: [
        { id: 5, question: "The best way to spend a Sunday is...", answer: "A long hike followed by a hearty brunch." },
    ],
    partnerPreferences: { ageRange: '27-34', religion: 'Jain, Hindu', profession: 'Any' },
    interestTags: ['Hiking', 'Medicine', 'Yoga', 'Healthy Eating', 'Documentaries'],
    dynamicBadge: {
        type: 'VERIFIED_PROFILER',
        text: 'Verified Profiler',
        description: 'This user has a complete and verified profile.'
    },
    isVerified: true,
    points: 500,
    presence: { status: 'offline', lastSeen: new Date(Date.now() - 1000 * 60 * 15).toISOString() }, // 15 mins ago
  },
  {
    id: 4,
    name: 'Sameer Khan',
    age: 32,
    city: 'Pune',
    profession: 'Musician',
    religion: 'Islam',
    height: "5'11\"",
    profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=256&h=256&fit=crop',
    bio: 'Musician, poet, and a bit of a dreamer. My life has a soundtrack, and I\'m looking for a duet partner.',
    story: 'Music is my language. It\'s how I process the world and connect with people. I spend my days writing songs and my nights performing them. It\'s a life filled with passion and creativity. I am looking for someone who appreciates art, can find beauty in the small things, and isn\'t afraid of a little improvisation in life\'s grand performance.',
    photos: [
      { id: 6, url: 'https://images.unsplash.com/photo-1499415479124-a3a41236464a?q=80&w=512', caption: 'In my element.' },
    ],
    prompts: [
        { id: 6, question: "My simple pleasures are...", answer: "The sound of rain, a new guitar string, and finding a great bookstore." },
    ],
    partnerPreferences: { ageRange: '28-36', religion: 'Any', profession: 'Creative fields' },
    interestTags: ['Guitar', 'Poetry', 'Indie Music', 'Vintage Shops', 'Cats'],
    isVerified: false,
    points: 150,
    presence: { status: 'offline', lastSeen: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString() }, // 3 hours ago
  },
];

export const mockConversations: Conversation[] = [
    {
        id: '1-2',
        participantIds: [1, 2],
        messages: [
            { senderId: 2, text: 'Hey, I love your bio! A fellow coffee enthusiast I see.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), status: 'read' },
            { senderId: 1, text: 'Haha thanks! You can never have too much coffee. What\'s your go-to cafe in Delhi?', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(), status: 'read' },
        ],
        typingUserIds: [],
    },
    {
        id: '1-3',
        participantIds: [1, 3],
        messages: [
            { senderId: 1, text: 'Your hiking photo is amazing! Where was that taken?', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), status: 'read' },
            { senderId: 3, text: 'Thanks! That was at Nandi Hills. The sunrise was worth the early morning trek. You should check it out sometime!', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 47).toISOString(), status: 'read' },
        ],
        typingUserIds: [],
    }
];

export const mockJournalEntries: JournalEntry[] = [
    {
        id: 'j1',
        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
        content: "Had a really nice chat with Priya today. She seems very genuine and kind. It's refreshing."
    },
    {
        id: 'j2',
        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
        content: "Feeling a bit tired of swiping. It's hard to get a real sense of someone from just a profile. Trying to stay optimistic."
    }
];