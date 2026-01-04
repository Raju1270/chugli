/**
 * CHAT UI STORE.
 * 
 * PURPOSE: MANAGES EPHEMERAL UI STATE THAT DOESN'T PERSIST.
 * RATIONALE: SEPARATES UI CONCERNS FROM BUSINESS LOGIC.
 * 
 * THIS STORE CONTAINS:
 * - SELECTED CHAT ID
 * - DRAFT MESSAGES
 * - SEARCH/FILTER STATE
 * - PANEL VISIBILITY
 * - UI-ONLY FLAGS
 * 
 * NO NETWORK LOGIC. NO SIDE EFFECTS.
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { EntityId } from '@/shared/types/common'

/**
 * PANEL STATE FOR RESPONSIVE UI.
 */
export type PanelState = 'list' | 'chat' | 'details' | 'split'

/**
 * DRAFT MESSAGE STATE.
 */
interface DraftMessage {
  chatId: EntityId
  content: string
  replyToId?: EntityId
  mentionedUserIds?: EntityId[]
  attachments?: File[]
}

/**
 * UI STATE SHAPE.
 */
interface ChatUIState {
  // NAVIGATION.
  selectedChatId: EntityId | null
  activePanelState: PanelState
  
  // SEARCH/FILTER.
  searchQuery: string
  filterTags: string[]
  showArchived: boolean
  showMuted: boolean
  
  // DRAFTS (KEYED BY CHAT ID).
  drafts: Map<EntityId, DraftMessage>
  
  // UI FLAGS.
  isChatListCollapsed: boolean
  isEmojiPickerOpen: boolean
  isAttachmentMenuOpen: boolean
  
  // SCROLL STATE (FOR RESTORATION).
  scrollPositions: Map<EntityId, number>
}

/**
 * UI ACTIONS.
 */
interface ChatUIActions {
  // NAVIGATION.
  selectChat: (chatId: EntityId | null) => void
  setPanelState: (state: PanelState) => void
  
  // SEARCH/FILTER.
  setSearchQuery: (query: string) => void
  toggleFilterTag: (tag: string) => void
  clearFilters: () => void
  toggleArchived: () => void
  toggleMuted: () => void
  
  // DRAFTS.
  saveDraft: (chatId: EntityId, content: string, replyToId?: EntityId) => void
  getDraft: (chatId: EntityId) => DraftMessage | undefined
  clearDraft: (chatId: EntityId) => void
  
  // UI TOGGLES.
  toggleChatListCollapse: () => void
  setEmojiPickerOpen: (isOpen: boolean) => void
  setAttachmentMenuOpen: (isOpen: boolean) => void
  
  // SCROLL MANAGEMENT.
  saveScrollPosition: (chatId: EntityId, position: number) => void
  getScrollPosition: (chatId: EntityId) => number | undefined
  
  // RESET.
  reset: () => void
}

type ChatUIStore = ChatUIState & ChatUIActions

/**
 * INITIAL STATE.
 */
const initialState: ChatUIState = {
  selectedChatId: null,
  activePanelState: 'split',
  searchQuery: '',
  filterTags: [],
  showArchived: false,
  showMuted: true,
  drafts: new Map(),
  isChatListCollapsed: false,
  isEmojiPickerOpen: false,
  isAttachmentMenuOpen: false,
  scrollPositions: new Map(),
}

/**
 * STORE IMPLEMENTATION.
 * PURE SYNCHRONOUS STATE MUTATIONS ONLY.
 */
export const useChatUIStore = create<ChatUIStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // NAVIGATION ACTIONS.
      selectChat: (chatId) => set({ selectedChatId: chatId }),
      
      setPanelState: (state) => set({ activePanelState: state }),

      // SEARCH/FILTER ACTIONS.
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      toggleFilterTag: (tag) => set((state) => {
        const tags = new Set(state.filterTags)
        if (tags.has(tag)) {
          tags.delete(tag)
        } else {
          tags.add(tag)
        }
        return { filterTags: Array.from(tags) }
      }),
      
      clearFilters: () => set({ searchQuery: '', filterTags: [] }),
      
      toggleArchived: () => set((state) => ({ showArchived: !state.showArchived })),
      
      toggleMuted: () => set((state) => ({ showMuted: !state.showMuted })),

      // DRAFT ACTIONS.
      saveDraft: (chatId, content, replyToId) => set((state) => {
        const newDrafts = new Map(state.drafts)
        newDrafts.set(chatId, { chatId, content, replyToId })
        return { drafts: newDrafts }
      }),
      
      getDraft: (chatId) => get().drafts.get(chatId),
      
      clearDraft: (chatId) => set((state) => {
        const newDrafts = new Map(state.drafts)
        newDrafts.delete(chatId)
        return { drafts: newDrafts }
      }),

      // UI TOGGLE ACTIONS.
      toggleChatListCollapse: () => set((state) => ({ 
        isChatListCollapsed: !state.isChatListCollapsed 
      })),
      
      setEmojiPickerOpen: (isOpen) => set({ isEmojiPickerOpen: isOpen }),
      
      setAttachmentMenuOpen: (isOpen) => set({ isAttachmentMenuOpen: isOpen }),

      // SCROLL ACTIONS.
      saveScrollPosition: (chatId, position) => set((state) => {
        const newPositions = new Map(state.scrollPositions)
        newPositions.set(chatId, position)
        return { scrollPositions: newPositions }
      }),
      
      getScrollPosition: (chatId) => get().scrollPositions.get(chatId),

      // RESET ACTION.
      reset: () => set(initialState),
    }),
    { name: 'ChatUIStore' }
  )
)
