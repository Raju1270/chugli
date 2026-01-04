/**
 * CHAT PRESENCE HOOK CONTRACT.
 * 
 * PURPOSE: PROVIDES USER PRESENCE/ONLINE STATUS.
 * RESPONSIBILITY: READS FROM RUNTIME STORE, NO NETWORK LOGIC.
 */

import type { EntityId } from '@/shared/types/common'
import type { UserPresence } from '../models/user.model'

export interface UseChatPresenceReturn {
  // PRESENCE DATA.
  getPresence: (userId: EntityId) => UserPresence | undefined
  isOnline: (userId: EntityId) => boolean
  getLastSeen: (userId: EntityId) => string // FORMATTED STRING.
  
  // BATCH QUERIES.
  getMultiplePresence: (userIds: EntityId[]) => Map<EntityId, UserPresence>
}

/**
 * USAGE:
 * 
 * const presence = useChatPresence()
 * 
 * const isUserOnline = presence.isOnline(userId)
 * const lastSeen = presence.getLastSeen(userId)
 * 
 * - READS FROM RUNTIME STORE ONLY.
 * - PROVIDES FORMATTED STRINGS FOR UI.
 */
export declare function useChatPresence(): UseChatPresenceReturn
