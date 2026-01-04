/**
 * CHAT MESSAGES HOOK CONTRACT.
 * 
 * PURPOSE: MANAGES MESSAGE LIST FOR A SPECIFIC CHAT.
 * RESPONSIBILITY: PROVIDES MESSAGES WITH REAL-TIME UPDATES.
 * 
 * IMPLEMENTATION NOTES:
 * - SHOULD USE TANSTACK QUERY WITH CHAT ID AS KEY.
 * - SHOULD MERGE PENDING MESSAGES FROM RUNTIME STORE.
 * - SHOULD HANDLE PAGINATION (LOAD OLDER MESSAGES).
 * - SHOULD UPDATE ON SERVER EVENTS (NEW MESSAGE, EDIT, DELETE).
 * - SHOULD GROUP MESSAGES BY DATE/SENDER FOR RENDERING.
 */

import type { EntityId } from '@/shared/types/common'
import type { Message } from '../models/message.model'

/**
 * GROUPED MESSAGES FOR EFFICIENT RENDERING.
 * RATIONALE: AVOID REDUNDANT DATE HEADERS AND AVATARS.
 */
export interface MessageGroup {
  date: string // "TODAY", "YESTERDAY", OR ISO DATE.
  messages: MessageCluster[]
}

export interface MessageCluster {
  senderId: EntityId
  senderName: string
  senderAvatar: string | null
  messages: Message[]
}

export interface UseChatMessagesReturn {
  // DATA.
  messages: Message[]
  groupedMessages: MessageGroup[]
  
  // LOADING STATES.
  isLoading: boolean
  isLoadingMore: boolean
  
  // PAGINATION.
  hasOlderMessages: boolean
  
  // ACTIONS.
  loadOlderMessages: () => Promise<void>
  
  // SCROLL MANAGEMENT.
  shouldScrollToBottom: boolean
  markScrolled: () => void
  
  // ERROR HANDLING.
  error: Error | null
  retry: () => void
}

/**
 * USAGE:
 * 
 * const { groupedMessages, isLoading, loadOlderMessages } = useChatMessages(chatId)
 * 
 * - MERGES SERVER MESSAGES + PENDING MESSAGES.
 * - GROUPS MESSAGES FOR UI EFFICIENCY.
 * - HANDLES SCROLL RESTORATION.
 * - SUBSCRIBES TO REAL-TIME EVENTS.
 */
export declare function useChatMessages(chatId: EntityId | null): UseChatMessagesReturn
