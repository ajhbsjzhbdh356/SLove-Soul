import { UserProfile, Conversation, Message, JournalEntry, PurchasableBadgeId, SharedMemory } from '../types';
import { otherUsers, mockConversations, mockJournalEntries } from './mockData';

// Simulate network latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// In-memory data stores
let profiles: UserProfile[] = otherUsers;
let conversations: Conversation[] = mockConversations;
let journalEntries: JournalEntry[] = mockJournalEntries;

export const mockApi = {
  async getProfiles(): Promise<UserProfile[]> {
    await delay(500);
    return JSON.parse(JSON.stringify(profiles));
  },
  async getConversations(): Promise<Conversation[]> {
    await delay(500);
    return JSON.parse(JSON.stringify(conversations));
  },
  async getJournalEntries(): Promise<JournalEntry[]> {
    await delay(500);
    return JSON.parse(JSON.stringify(journalEntries));
  },
  async updateProfile(id: number, updates: Partial<UserProfile>): Promise<UserProfile> {
    await delay(300);
    // Note: this only updates other users in the mock. The current user is managed in useAuth
    profiles = profiles.map(p => p.id === id ? { ...p, ...updates } : p);
    return profiles.find(p => p.id === id)!;
  },
  async sendMessage(conversationId: string, message: Omit<Message, 'timestamp'>): Promise<Message> {
    await delay(200);
    const newMessage: Message = { ...message, timestamp: new Date().toISOString() };
    conversations = conversations.map(c => 
        c.id === conversationId ? { ...c, messages: [...c.messages, newMessage] } : c
    );
    return newMessage;
  },
  async getOrCreateConversation(currentUserId: number, otherUserId: number): Promise<Conversation> {
    await delay(200);
    const conversationId1 = `${currentUserId}-${otherUserId}`;
    const conversationId2 = `${otherUserId}-${currentUserId}`;
    
    let conversation = conversations.find(c => c.id === conversationId1 || c.id === conversationId2);
    
    if (conversation) {
        return conversation;
    }
    
    const newConversation: Conversation = {
        id: conversationId1,
        participantIds: [currentUserId, otherUserId],
        messages: [],
        typingUserIds: [],
    };
    conversations.push(newConversation);
    return newConversation;
  },
  async addJournalEntry(content: string): Promise<JournalEntry> {
    await delay(300);
    const newEntry: JournalEntry = {
      id: `j${Date.now()}`,
      date: new Date().toISOString(),
      content,
    };
    journalEntries.unshift(newEntry);
    return newEntry;
  },
  async deleteJournalEntry(id: string): Promise<void> {
    await delay(300);
    journalEntries = journalEntries.filter(entry => entry.id !== id);
  },
  async addSharedMemory(conversationId: string, memoryData: Omit<SharedMemory, 'id'>): Promise<SharedMemory> {
      await delay(300);
      const newMemory: SharedMemory = { ...memoryData, id: `mem-${Date.now()}` };
      conversations = conversations.map(c => {
          if (c.id === conversationId) {
              return { ...c, memories: [...(c.memories || []), newMemory] };
          }
          return c;
      });
      return newMemory;
  },
};