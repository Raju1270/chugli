/**
 * CHAT ACTIONS HOOK CONTRACT.
 * 
 * PURPOSE: PROVIDES MESSAGE ACTIONS (EDIT, DELETE, REACT, REPLY).
 * RESPONSIBILITY: EMITS CLIENT EVENTS, UPDATES OPTIMISTIC STATE.
 * 
 * IMPLEMENTATION NOTES:
 * - SHOULD EMIT CLIENT EVENTS.
 * - SHOULD UPDATE UI OPTIMISTICALLY.
 * - SHOULD HANDLE ROLLBACK ON FAILURE.
 */

import type { EntityId } from '@/shared/types/common'
import type { MessageType } from '../models/message.model'

export interface UseChatActionsReturn {
  // MESSAGE ACTIONS.
  editMessage: (messageId: EntityId, content: string) => Promise<void>
  deleteMessage: (messageId: EntityId, deleteForEveryone: boolean) => Promise<void>
  reactToMessage: (messageId: EntityId, emoji: string) => Promise<void>
  removeReaction: (messageId: EntityId, emoji: string) => Promise<void>
  
  // MESSAGE OPERATIONS.
  forwardMessage: (messageId: EntityId, toChatIds: EntityId[]) => Promise<void>
  pinMessage: (messageId: EntityId) => Promise<void>
  unpinMessage: (messageId: EntityId) => Promise<void>
  
  // CHAT OPERATIONS.
  muteChat: (chatId: EntityId, duration?: number) => Promise<void>
  unmuteChat: (chatId: EntityId) => Promise<void>
  archiveChat: (chatId: EntityId) => Promise<void>
  unarchiveChat: (chatId: EntityId) => Promise<void>
  deleteChat: (chatId: EntityId) => Promise<void>
  
  // READ RECEIPTS.
  markAsRead: (chatId: EntityId, messageIds: EntityId[]) => Promise<void>
  markChatAsRead: (chatId: EntityId) => Promise<void>
}

/**
 * USAGE:
 * 
 * const actions = useChatActions()
 * 
 * <Button onClick={() => actions.reactToMessage(msgId, '👍')}>
 *   👍 Like
 * </Button>
 * 
 * - HANDLES OPTIMISTIC UPDATES.
 * - EMITS CLIENT EVENTS.
 * - SHOWS ERROR TOASTS ON FAILURE.
 */
export declare function useChatActions(): UseChatActionsReturn
