import { apiService } from './apiService'
import type { Chat, Message } from '@/types/chat'

export const chatService = {
  // FETCH ALL CHATS FOR CURRENT USER.
  getChats: async (): Promise<Chat[]> => {
    const response = await apiService.get('api/chats')
    return response.data
  },

  // FETCH MESSAGES FOR SPECIFIC CHAT.
  getChatMessages: async (chatId: string): Promise<Message[]> => {
    const response = await apiService.get(`api/chats/${chatId}/messages`)
    return response.data
  },

  // SEND MESSAGE TO SPECIFIC CHAT.
  sendMessage: async (chatId: string, text: string): Promise<Message> => {
    const response = await apiService.post(`api/chats/${chatId}/messages`, { text })
    return response.data
  },

  // MARK MESSAGES AS READ.
  markAsRead: async (chatId: string): Promise<void> => {
    await apiService.patch(`api/chats/${chatId}/read`)
  },

  // SEARCH CHATS.
  searchChats: async (query: string): Promise<Chat[]> => {
    const response = await apiService.get(`api/chats/search?q=${encodeURIComponent(query)}`)
    return response.data
  },
}
