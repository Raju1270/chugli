/**
 * CLIENT EVENT CONTRACTS.
 * DEFINES ALL EVENTS THE CLIENT CAN EMIT TO THE SERVER.
 * 
 * PATTERN: <domain>:<action>
 * RATIONALE: NAMESPACED EVENTS PREVENT COLLISIONS AND IMPROVE DEBUGGING.
 */

import type { EntityId, Timestamp } from '@/shared/types/common'
import type { MessageType, MessageReaction } from '../models/message.model'
import type { PresenceStatus } from '@/shared/types/common'

/**
 * MESSAGE EVENTS.
 */
export interface MessageSendPayload {
  chatId: EntityId
  tempId: string // CLIENT-SIDE ID FOR OPTIMISTIC UPDATES.
  type: MessageType
  content: string
  attachments?: File[]
  replyTo?: EntityId
  mentions?: EntityId[]
}

export interface MessageEditPayload {
  messageId: EntityId
  content: string
}

export interface MessageDeletePayload {
  messageId: EntityId
  deleteForEveryone?: boolean // VS DELETE FOR ME.
}

export interface MessageReactPayload {
  messageId: EntityId
  emoji: string
  remove?: boolean
}

export interface MessageReadPayload {
  chatId: EntityId
  messageIds: EntityId[]
}

/**
 * TYPING EVENTS.
 */
export interface TypingStartPayload {
  chatId: EntityId
}

export interface TypingStopPayload {
  chatId: EntityId
}

/**
 * PRESENCE EVENTS.
 */
export interface PresenceUpdatePayload {
  status: PresenceStatus
  customStatus?: string
}

/**
 * CHAT EVENTS.
 */
export interface ChatCreatePayload {
  type: 'direct' | 'group'
  name?: string
  participantIds: EntityId[]
  description?: string
}

export interface ChatSettingsUpdatePayload {
  chatId: EntityId
  settings: {
    isMuted?: boolean
    muteUntil?: Timestamp
    isPinned?: boolean
    isArchived?: boolean
  }
}

export interface ChatParticipantAddPayload {
  chatId: EntityId
  userIds: EntityId[]
}

export interface ChatParticipantRemovePayload {
  chatId: EntityId
  userId: EntityId
}

/**
 * FILE UPLOAD EVENTS.
 */
export interface FileUploadStartPayload {
  chatId: EntityId
  fileId: string
  fileName: string
  fileSize: number
  fileType: string
}

export interface FileUploadProgressPayload {
  fileId: string
  loaded: number
  total: number
}

/**
 * VOICE/VIDEO CALL EVENTS.
 */
export interface CallInitiatePayload {
  chatId: EntityId
  type: 'audio' | 'video'
}

export interface CallAnswerPayload {
  callId: EntityId
}

export interface CallRejectPayload {
  callId: EntityId
}

export interface CallEndPayload {
  callId: EntityId
}

/**
 * UNIFIED CLIENT EVENT MAP.
 * MAPS EVENT NAMES TO THEIR PAYLOAD TYPES.
 */
export interface ClientEvents {
  // MESSAGES.
  'message:send': MessageSendPayload
  'message:edit': MessageEditPayload
  'message:delete': MessageDeletePayload
  'message:react': MessageReactPayload
  'message:read': MessageReadPayload
  
  // TYPING.
  'typing:start': TypingStartPayload
  'typing:stop': TypingStopPayload
  
  // PRESENCE.
  'presence:update': PresenceUpdatePayload
  
  // CHATS.
  'chat:create': ChatCreatePayload
  'chat:settings': ChatSettingsUpdatePayload
  'chat:participant:add': ChatParticipantAddPayload
  'chat:participant:remove': ChatParticipantRemovePayload
  
  // FILES.
  'file:upload:start': FileUploadStartPayload
  'file:upload:progress': FileUploadProgressPayload
  
  // CALLS.
  'call:initiate': CallInitiatePayload
  'call:answer': CallAnswerPayload
  'call:reject': CallRejectPayload
  'call:end': CallEndPayload
}

/**
 * TYPE-SAFE EVENT EMITTER SIGNATURE.
 */
export type EmitEvent = <K extends keyof ClientEvents>(
  event: K,
  payload: ClientEvents[K]
) => void | Promise<void>
