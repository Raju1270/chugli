/**
 * USER DOMAIN MODEL.
 * REPRESENTS A CHAT PARTICIPANT WITH PROFILE AND PRESENCE.
 */

import type { EntityId, PresenceStatus, Timestamp } from '@/shared/types/common'

export interface User {
  id: EntityId
  username: string
  displayName: string
  avatar: string | null
  bio: string | null
  email?: string // OPTIONAL FOR PRIVACY.
  phoneNumber?: string
  createdAt: Timestamp
  lastSeenAt: Timestamp
}

/**
 * PRESENCE INFORMATION FOR REAL-TIME STATUS.
 * SEPARATE FROM USER TO AVOID STALE CACHE ISSUES.
 */
export interface UserPresence {
  userId: EntityId
  status: PresenceStatus
  lastSeenAt: Timestamp
  customStatus?: string // "IN A MEETING", "ON VACATION", ETC.
}

/**
 * TYPING INDICATOR STATE.
 * EPHEMERAL DATA THAT DOESN'T PERSIST.
 */
export interface TypingState {
  chatId: EntityId
  userId: EntityId
  startedAt: Timestamp
}

/**
 * USER PREFERENCES FOR CHAT SETTINGS.
 */
export interface UserPreferences {
  userId: EntityId
  theme: 'light' | 'dark' | 'system'
  notifications: {
    enabled: boolean
    sound: boolean
    desktop: boolean
  }
  privacy: {
    showLastSeen: boolean
    showReadReceipts: boolean
    showTypingIndicator: boolean
  }
}
