/**
 * MESSAGE DOMAIN MODEL.
 * CORE ENTITY FOR CHAT COMMUNICATION WITH FULL FEATURE SUPPORT.
 */

import type { EntityId, Timestamp } from '@/shared/types/common'

/**
 * MESSAGE STATUS LIFECYCLE.
 * TRACKS DELIVERY AND READ STATE.
 */
export type MessageStatus = 
  | 'sending'    // CLIENT-SIDE OPTIMISTIC.
  | 'sent'       // SERVER ACKNOWLEDGED.
  | 'delivered'  // RECIPIENT DEVICE RECEIVED.
  | 'read'       // RECIPIENT VIEWED.
  | 'failed'     // SEND FAILED, RETRY AVAILABLE.

/**
 * MESSAGE CONTENT TYPES.
 * EXTENSIBLE FOR FUTURE MEDIA TYPES.
 */
export type MessageType = 
  | 'text'
  | 'image'
  | 'video'
  | 'audio'
  | 'document'
  | 'location'
  | 'contact'
  | 'voice_note'
  | 'poll'
  | 'system' // JOIN/LEAVE/ADMIN ACTIONS.

/**
 * ATTACHMENT METADATA.
 */
export interface Attachment {
  id: EntityId
  type: 'image' | 'video' | 'audio' | 'document'
  name: string
  url: string
  thumbnailUrl?: string
  size: number // BYTES.
  mimeType: string
  width?: number
  height?: number
  duration?: number // FOR AUDIO/VIDEO IN SECONDS.
}

/**
 * MESSAGE REACTION.
 * SUPPORTS EMOJI REACTIONS ON MESSAGES.
 */
export interface MessageReaction {
  emoji: string
  userId: EntityId
  createdAt: Timestamp
}

/**
 * REPLY CONTEXT.
 * REFERENCES PARENT MESSAGE FOR THREADS.
 */
export interface MessageReply {
  messageId: EntityId
  senderId: EntityId
  senderName: string
  text: string // TRUNCATED PREVIEW.
  attachmentType?: MessageType
}

/**
 * CORE MESSAGE ENTITY.
 */
export interface Message {
  id: EntityId
  chatId: EntityId
  senderId: EntityId
  type: MessageType
  content: string
  status: MessageStatus
  createdAt: Timestamp
  updatedAt?: Timestamp
  deletedAt?: Timestamp
  
  // ADVANCED FEATURES.
  attachments?: Attachment[]
  reactions?: MessageReaction[]
  replyTo?: MessageReply
  editHistory?: MessageEdit[]
  
  // METADATA.
  isForwarded?: boolean
  isPinned?: boolean
  mentionedUserIds?: EntityId[]
  
  // READ RECEIPTS.
  readBy?: ReadReceipt[]
  deliveredTo?: EntityId[]
}

/**
 * MESSAGE EDIT HISTORY.
 * MAINTAINS AUDIT TRAIL FOR EDITED MESSAGES.
 */
export interface MessageEdit {
  content: string
  editedAt: Timestamp
}

/**
 * READ RECEIPT TRACKING.
 */
export interface ReadReceipt {
  userId: EntityId
  readAt: Timestamp
}

/**
 * OPTIMISTIC MESSAGE FOR CLIENT-SIDE RENDERING.
 * USED BEFORE SERVER CONFIRMATION.
 */
export interface OptimisticMessage extends Omit<Message, 'id'> {
  tempId: string // CLIENT-GENERATED ID.
  retryCount?: number
}
