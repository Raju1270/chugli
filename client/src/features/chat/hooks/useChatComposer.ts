/**
 * CHAT COMPOSER HOOK CONTRACT.
 * 
 * PURPOSE: MANAGES MESSAGE COMPOSITION AND SENDING.
 * RESPONSIBILITY: HANDLES TEXT INPUT, ATTACHMENTS, REPLIES, MENTIONS.
 * 
 * IMPLEMENTATION NOTES:
 * - SHOULD SAVE DRAFTS TO ZUSTAND UI STORE.
 * - SHOULD EMIT CLIENT EVENTS FOR SEND/TYPING.
 * - SHOULD ADD OPTIMISTIC MESSAGE TO RUNTIME STORE.
 * - SHOULD HANDLE RETRY LOGIC FOR FAILED SENDS.
 * - SHOULD VALIDATE INPUT (LENGTH, ATTACHMENT SIZE).
 */

import type { EntityId } from '@/shared/types/common'
import type { MessageType } from '../models/message.model'

export interface ComposerState {
  content: string
  replyToId: EntityId | null
  mentionedUserIds: EntityId[]
  attachments: File[]
}

export interface UseChatComposerReturn {
  // STATE.
  content: string
  replyToId: EntityId | null
  attachments: File[]
  
  // VALIDATION.
  isValid: boolean
  canSend: boolean
  characterCount: number
  maxCharacters: number
  
  // ACTIONS.
  setContent: (content: string) => void
  addAttachment: (file: File) => void
  removeAttachment: (index: number) => void
  setReplyTo: (messageId: EntityId | null) => void
  addMention: (userId: EntityId) => void
  
  // SEND.
  send: () => Promise<void>
  sendWithType: (type: MessageType) => Promise<void>
  
  // DRAFT MANAGEMENT.
  saveDraft: () => void
  loadDraft: () => void
  clearDraft: () => void
  
  // TYPING INDICATOR.
  startTyping: () => void
  stopTyping: () => void
  
  // RESET.
  reset: () => void
}

/**
 * USAGE:
 * 
 * const composer = useChatComposer(chatId)
 * 
 * <Input 
 *   value={composer.content}
 *   onChange={(e) => composer.setContent(e.target.value)}
 *   onKeyPress={(e) => e.key === 'Enter' && composer.send()}
 * />
 * 
 * - AUTOMATICALLY SAVES DRAFTS ON UNMOUNT.
 * - EMITS TYPING EVENTS WITH THROTTLING.
 * - HANDLES OPTIMISTIC UPDATES.
 */
export declare function useChatComposer(chatId: EntityId | null): UseChatComposerReturn
