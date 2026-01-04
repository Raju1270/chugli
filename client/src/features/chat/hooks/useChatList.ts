/**
 * CHAT LIST HOOK CONTRACT.
 * 
 * PURPOSE: MANAGES CHAT LIST RENDERING AND FILTERING.
 * RESPONSIBILITY: PROVIDES FILTERED/SORTED CHAT DATA FOR SIDEBAR.
 * 
 * IMPLEMENTATION NOTES:
 * - SHOULD USE TANSTACK QUERY FOR SERVER STATE.
 * - SHOULD INTEGRATE WITH ZUSTAND UI STORE FOR SEARCH/FILTERS.
 * - SHOULD HANDLE PAGINATION/INFINITE SCROLL.
 * - SHOULD UPDATE ON SERVER EVENTS (NEW MESSAGE, ETC).
 */

import type { ChatListItem } from '../models/chat.model'
import type { LoadingState } from '@/shared/types/common'

export interface UseChatListReturn {
  // DATA.
  chats: ChatListItem[]
  filteredChats: ChatListItem[]
  
  // LOADING STATES.
  isLoading: boolean
  isRefreshing: boolean
  isFetchingMore: boolean
  
  // PAGINATION.
  hasMore: boolean
  
  // ACTIONS.
  refresh: () => Promise<void>
  fetchMore: () => Promise<void>
  
  // ERROR HANDLING.
  error: Error | null
  retry: () => void
}

/**
 * USAGE:
 * 
 * const { chats, filteredChats, isLoading, refresh } = useChatList()
 * 
 * - AUTOMATICALLY FILTERS BASED ON ZUSTAND UI STORE (SEARCH/TAGS).
 * - SUBSCRIBES TO SERVER EVENTS FOR REAL-TIME UPDATES.
 * - HANDLES OPTIMISTIC UPDATES FOR NEW MESSAGES.
 */
export declare function useChatList(): UseChatListReturn
