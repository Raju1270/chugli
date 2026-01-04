/**
 * SERVER EVENT CONTRACTS.
 * DEFINES ALL EVENTS THE SERVER CAN EMIT TO THE CLIENT.
 * 
 * PATTERN: <domain>:<action>
 * RATIONALE: CONSISTENT WITH CLIENT EVENTS FOR BIDIRECTIONAL CLARITY.
 */

import type { EntityId, Timestamp } from '@/shared/types/common'
import type { Message } from '../models/message.model'
import type { Chat, ChatListItem } from '../models/chat.model'
import type { UserPresence } from '../models/user.model'

/**
 * MESSAGE EVENTS FROM SERVER.
 */
export interface MessageNewPayload {
  message: Message
}

export interface MessageUpdatedPayload {
  messageId: EntityId
  updates: Partial<Message>
}

export interface MessageDeletedPayload {
  messageId: EntityId
  chatId: EntityId
  deletedAt: Timestamp
}

export interface MessageReactionPayload {
  messageId: EntityId
  userId: EntityId
  emoji: string
  action: 'add' | 'remove'
}

export interface MessageStatusPayload {
  messageId: EntityId
  status: 'sent' | 'delivered' | 'read'
  userId?: EntityId // WHO READ/RECEIVED IT.
  timestamp: Timestamp
}

/**
 * TYPING EVENTS FROM SERVER.
 */
export interface TypingIndicatorPayload {
  chatId: EntityId
  userId: EntityId
  userName: string
  isTyping: boolean
}

/**
 * PRESENCE EVENTS FROM SERVER.
 */
export interface PresenceChangedPayload {
  presence: UserPresence
}

export interface PresenceBatchPayload {
  presences: UserPresence[]
}

/**
 * CHAT EVENTS FROM SERVER.
 */
export interface ChatCreatedPayload {
  chat: Chat
}

export interface ChatUpdatedPayload {
  chatId: EntityId
  updates: Partial<Chat>
}

export interface ChatDeletedPayload {
  chatId: EntityId
}

export interface ChatListPayload {
  chats: ChatListItem[]
  hasMore: boolean
  cursor?: string
}

/**
 * PARTICIPANT EVENTS.
 */
export interface ParticipantJoinedPayload {
  chatId: EntityId
  userId: EntityId
  userName: string
  timestamp: Timestamp
}

export interface ParticipantLeftPayload {
  chatId: EntityId
  userId: EntityId
  userName: string
  timestamp: Timestamp
}

/**
 * CONNECTION EVENTS.
 */
export interface ConnectionStatePayload {
  state: 'connected' | 'disconnected' | 'reconnecting'
  reason?: string
}

export interface SyncRequestPayload {
  lastSyncedAt: Timestamp
}

export interface SyncCompletePayload {
  messages: Message[]
  chats: Chat[]
  syncedAt: Timestamp
}

/**
 * ERROR EVENTS.
 */
export interface ErrorPayload {
  code: string
  message: string
  context?: {
    eventType?: string
    payload?: unknown
  }
}

/**
 * CALL EVENTS FROM SERVER.
 */
export interface CallIncomingPayload {
  callId: EntityId
  chatId: EntityId
  callerId: EntityId
  callerName: string
  type: 'audio' | 'video'
}

export interface CallEndedPayload {
  callId: EntityId
  reason: 'completed' | 'missed' | 'rejected' | 'failed'
  duration?: number
}

/**
 * UNIFIED SERVER EVENT MAP.
 * MAPS EVENT NAMES TO THEIR PAYLOAD TYPES.
 */
export interface ServerEvents {
  // MESSAGES.
  'message:new': MessageNewPayload
  'message:updated': MessageUpdatedPayload
  'message:deleted': MessageDeletedPayload
  'message:reaction': MessageReactionPayload
  'message:status': MessageStatusPayload
  
  // TYPING.
  'typing:indicator': TypingIndicatorPayload
  
  // PRESENCE.
  'presence:changed': PresenceChangedPayload
  'presence:batch': PresenceBatchPayload
  
  // CHATS.
  'chat:created': ChatCreatedPayload
  'chat:updated': ChatUpdatedPayload
  'chat:deleted': ChatDeletedPayload
  'chat:list': ChatListPayload
  
  // PARTICIPANTS.
  'participant:joined': ParticipantJoinedPayload
  'participant:left': ParticipantLeftPayload
  
  // CONNECTION.
  'connection:state': ConnectionStatePayload
  'sync:request': SyncRequestPayload
  'sync:complete': SyncCompletePayload
  
  // ERRORS.
  'error': ErrorPayload
  
  // CALLS.
  'call:incoming': CallIncomingPayload
  'call:ended': CallEndedPayload
}

/**
 * TYPE-SAFE EVENT LISTENER SIGNATURE.
 */
export type OnEvent = <K extends keyof ServerEvents>(
  event: K,
  handler: (payload: ServerEvents[K]) => void
) => void
