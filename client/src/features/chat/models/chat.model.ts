/**
 * CHAT DOMAIN MODEL.
 * REPRESENTS A CONVERSATION BETWEEN ONE OR MORE PARTICIPANTS.
 */

import type { EntityId, Timestamp } from '@/shared/types/common'
import type { Message } from './message.model'

/**
 * CHAT TYPE DETERMINES BEHAVIOR AND UI.
 */
export type ChatType = 
  | 'direct'      // ONE-ON-ONE.
  | 'group'       // MULTIPLE PARTICIPANTS.
  | 'channel'     // BROADCAST-ONLY.
  | 'announcement' // READ-ONLY FOR NON-ADMINS.

/**
 * PARTICIPANT ROLE IN GROUP CHATS.
 */
export type ParticipantRole = 'owner' | 'admin' | 'member' | 'guest'

/**
 * CHAT PARTICIPANT WITH ROLE.
 */
export interface ChatParticipant {
  userId: EntityId
  role: ParticipantRole
  joinedAt: Timestamp
  isActive: boolean
  lastReadMessageId?: EntityId
  isMuted?: boolean
}

/**
 * CHAT SETTINGS AND PREFERENCES.
 */
export interface ChatSettings {
  isMuted: boolean
  muteUntil?: Timestamp
  isPinned: boolean
  isArchived: boolean
  notifications: boolean
  customWallpaper?: string
}

/**
 * UNREAD COUNT METADATA.
 */
export interface UnreadInfo {
  count: number
  lastUnreadMessageId?: EntityId
  hasMentions?: boolean
}

/**
 * CORE CHAT ENTITY.
 */
export interface Chat {
  id: EntityId
  type: ChatType
  name: string
  avatar: string | null
  description?: string
  createdAt: Timestamp
  updatedAt: Timestamp
  
  // PARTICIPANTS.
  participants: ChatParticipant[]
  participantCount: number
  
  // LAST MESSAGE FOR LIST PREVIEW.
  lastMessage?: Message
  lastMessageAt?: Timestamp
  
  // USER-SPECIFIC STATE.
  unread: UnreadInfo
  settings: ChatSettings
  
  // GROUP-SPECIFIC.
  createdBy?: EntityId
  inviteLink?: string
  
  // METADATA.
  tags?: string[]
  isVerified?: boolean
}

/**
 * CHAT LIST ITEM FOR SIDEBAR.
 * OPTIMIZED PROJECTION OF CHAT FOR LIST RENDERING.
 */
export interface ChatListItem {
  id: EntityId
  type: ChatType
  name: string
  avatar: string | null
  lastMessageText: string
  lastMessageAt: Timestamp
  unreadCount: number
  hasMentions: boolean
  isPinned: boolean
  isMuted: boolean
  isTyping: boolean
  isOnline: boolean
}

/**
 * CHAT DRAFT FOR UNSENT MESSAGES.
 */
export interface ChatDraft {
  chatId: EntityId
  content: string
  attachments?: File[]
  replyTo?: EntityId
  savedAt: Timestamp
}
