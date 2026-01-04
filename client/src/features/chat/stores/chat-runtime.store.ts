/**
 * CHAT RUNTIME STORE.
 * 
 * PURPOSE: MANAGES REAL-TIME STATE THAT CHANGES FREQUENTLY.
 * RATIONALE: SEPARATED FROM UI STORE TO PREVENT UNNECESSARY RERENDERS.
 * 
 * THIS STORE CONTAINS:
 * - TYPING INDICATORS
 * - PRESENCE STATE
 * - CONNECTION STATUS
 * - PENDING/OPTIMISTIC UPDATES
 * 
 * NO NETWORK LOGIC. STATE IS UPDATED BY EVENT HANDLERS.
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { EntityId, ConnectionState } from '@/shared/types/common'
import type { UserPresence, TypingState } from '../models/user.model'
import type { OptimisticMessage } from '../models/message.model'

/**
 * RUNTIME STATE SHAPE.
 */
interface ChatRuntimeState {
  // CONNECTION.
  connectionState: ConnectionState
  lastConnectedAt: number | null
  reconnectAttempts: number
  
  // TYPING INDICATORS (KEYED BY CHAT ID).
  typingUsers: Map<EntityId, TypingState[]>
  
  // PRESENCE (KEYED BY USER ID).
  presenceMap: Map<EntityId, UserPresence>
  
  // PENDING MESSAGES (OPTIMISTIC UPDATES).
  pendingMessages: Map<string, OptimisticMessage> // KEYED BY TEMP ID.
  
  // FAILED OPERATIONS (FOR RETRY).
  failedMessageIds: Set<string>
  
  // SYNC STATE.
  isSyncing: boolean
  lastSyncedAt: number | null
}

/**
 * RUNTIME ACTIONS.
 */
interface ChatRuntimeActions {
  // CONNECTION.
  setConnectionState: (state: ConnectionState) => void
  incrementReconnectAttempts: () => void
  resetReconnectAttempts: () => void
  
  // TYPING.
  addTypingUser: (chatId: EntityId, userId: EntityId) => void
  removeTypingUser: (chatId: EntityId, userId: EntityId) => void
  getTypingUsers: (chatId: EntityId) => TypingState[]
  clearStaleTyping: () => void // CLEANUP EXPIRED TYPING STATES.
  
  // PRESENCE.
  setPresence: (userId: EntityId, presence: UserPresence) => void
  batchSetPresence: (presences: UserPresence[]) => void
  getPresence: (userId: EntityId) => UserPresence | undefined
  
  // PENDING MESSAGES.
  addPendingMessage: (message: OptimisticMessage) => void
  removePendingMessage: (tempId: string) => void
  getPendingMessages: (chatId: EntityId) => OptimisticMessage[]
  
  // FAILED OPERATIONS.
  markMessageFailed: (tempId: string) => void
  retryFailedMessage: (tempId: string) => void
  clearFailedMessage: (tempId: string) => void
  
  // SYNC.
  setSyncing: (isSyncing: boolean) => void
  updateLastSyncedAt: () => void
  
  // RESET.
  reset: () => void
}

type ChatRuntimeStore = ChatRuntimeState & ChatRuntimeActions

/**
 * INITIAL STATE.
 */
const initialState: ChatRuntimeState = {
  connectionState: 'disconnected',
  lastConnectedAt: null,
  reconnectAttempts: 0,
  typingUsers: new Map(),
  presenceMap: new Map(),
  pendingMessages: new Map(),
  failedMessageIds: new Set(),
  isSyncing: false,
  lastSyncedAt: null,
}

/**
 * TYPING INDICATOR TIMEOUT (MS).
 * IF NO UPDATE RECEIVED, ASSUME USER STOPPED TYPING.
 */
const TYPING_TIMEOUT = 5000

/**
 * STORE IMPLEMENTATION.
 */
export const useChatRuntimeStore = create<ChatRuntimeStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // CONNECTION ACTIONS.
      setConnectionState: (state) => set({ 
        connectionState: state,
        lastConnectedAt: state === 'connected' ? Date.now() : get().lastConnectedAt
      }),
      
      incrementReconnectAttempts: () => set((state) => ({ 
        reconnectAttempts: state.reconnectAttempts + 1 
      })),
      
      resetReconnectAttempts: () => set({ reconnectAttempts: 0 }),

      // TYPING ACTIONS.
      addTypingUser: (chatId, userId) => set((state) => {
        const newTypingUsers = new Map(state.typingUsers)
        const chatTyping = newTypingUsers.get(chatId) || []
        const existing = chatTyping.findIndex(t => t.userId === userId)
        
        const typingState: TypingState = {
          chatId,
          userId,
          startedAt: Date.now(),
        }
        
        if (existing >= 0) {
          chatTyping[existing] = typingState
        } else {
          chatTyping.push(typingState)
        }
        
        newTypingUsers.set(chatId, chatTyping)
        return { typingUsers: newTypingUsers }
      }),
      
      removeTypingUser: (chatId, userId) => set((state) => {
        const newTypingUsers = new Map(state.typingUsers)
        const chatTyping = newTypingUsers.get(chatId) || []
        const filtered = chatTyping.filter(t => t.userId !== userId)
        
        if (filtered.length > 0) {
          newTypingUsers.set(chatId, filtered)
        } else {
          newTypingUsers.delete(chatId)
        }
        
        return { typingUsers: newTypingUsers }
      }),
      
      getTypingUsers: (chatId) => get().typingUsers.get(chatId) || [],
      
      clearStaleTyping: () => set((state) => {
        const now = Date.now()
        const newTypingUsers = new Map(state.typingUsers)
        
        for (const [chatId, users] of newTypingUsers.entries()) {
          const active = users.filter(u => now - u.startedAt < TYPING_TIMEOUT)
          if (active.length === 0) {
            newTypingUsers.delete(chatId)
          } else {
            newTypingUsers.set(chatId, active)
          }
        }
        
        return { typingUsers: newTypingUsers }
      }),

      // PRESENCE ACTIONS.
      setPresence: (userId, presence) => set((state) => {
        const newPresenceMap = new Map(state.presenceMap)
        newPresenceMap.set(userId, presence)
        return { presenceMap: newPresenceMap }
      }),
      
      batchSetPresence: (presences) => set((state) => {
        const newPresenceMap = new Map(state.presenceMap)
        for (const presence of presences) {
          newPresenceMap.set(presence.userId, presence)
        }
        return { presenceMap: newPresenceMap }
      }),
      
      getPresence: (userId) => get().presenceMap.get(userId),

      // PENDING MESSAGE ACTIONS.
      addPendingMessage: (message) => set((state) => {
        const newPending = new Map(state.pendingMessages)
        newPending.set(message.tempId, message)
        return { pendingMessages: newPending }
      }),
      
      removePendingMessage: (tempId) => set((state) => {
        const newPending = new Map(state.pendingMessages)
        newPending.delete(tempId)
        return { pendingMessages: newPending }
      }),
      
      getPendingMessages: (chatId) => {
        const pending = get().pendingMessages
        return Array.from(pending.values()).filter(m => m.chatId === chatId)
      },

      // FAILED OPERATION ACTIONS.
      markMessageFailed: (tempId) => set((state) => {
        const newFailed = new Set(state.failedMessageIds)
        newFailed.add(tempId)
        return { failedMessageIds: newFailed }
      }),
      
      retryFailedMessage: (tempId) => set((state) => {
        const newFailed = new Set(state.failedMessageIds)
        newFailed.delete(tempId)
        return { failedMessageIds: newFailed }
      }),
      
      clearFailedMessage: (tempId) => set((state) => {
        const newFailed = new Set(state.failedMessageIds)
        const newPending = new Map(state.pendingMessages)
        newFailed.delete(tempId)
        newPending.delete(tempId)
        return { 
          failedMessageIds: newFailed,
          pendingMessages: newPending 
        }
      }),

      // SYNC ACTIONS.
      setSyncing: (isSyncing) => set({ isSyncing }),
      
      updateLastSyncedAt: () => set({ lastSyncedAt: Date.now() }),

      // RESET ACTION.
      reset: () => set(initialState),
    }),
    { name: 'ChatRuntimeStore' }
  )
)

/**
 * CLEANUP INTERVAL FOR STALE TYPING INDICATORS.
 * RUN IN EFFECT AT APP LEVEL.
 */
export const startTypingCleanup = () => {
  const interval = setInterval(() => {
    useChatRuntimeStore.getState().clearStaleTyping()
  }, TYPING_TIMEOUT)
  
  return () => clearInterval(interval)
}
