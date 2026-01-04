/**
 * CHAT SCROLL HOOK CONTRACT.
 * 
 * PURPOSE: MANAGES SCROLL BEHAVIOR IN MESSAGE LIST.
 * RESPONSIBILITY: HANDLES AUTO-SCROLL, SCROLL RESTORATION, LOAD MORE.
 * 
 * IMPLEMENTATION NOTES:
 * - SHOULD DETECT WHEN USER IS AT BOTTOM.
 * - SHOULD AUTO-SCROLL ON NEW MESSAGE IF AT BOTTOM.
 * - SHOULD RESTORE SCROLL ON NAVIGATION BACK.
 * - SHOULD TRIGGER LOAD MORE AT TOP.
 * - SHOULD SAVE POSITION TO ZUSTAND UI STORE.
 */

import type { RefObject } from 'react'
import type { EntityId } from '@/shared/types/common'

export interface UseChatScrollReturn {
  // REFS FOR SCROLL CONTAINER AND END MARKER.
  scrollContainerRef: RefObject<HTMLDivElement>
  scrollEndRef: RefObject<HTMLDivElement>
  
  // STATE.
  isAtBottom: boolean
  isNearTop: boolean
  showScrollToBottom: boolean
  unreadCount: number // MESSAGES BELOW FOLD.
  
  // ACTIONS.
  scrollToBottom: (behavior?: ScrollBehavior) => void
  scrollToMessage: (messageId: EntityId) => void
  saveScrollPosition: () => void
  restoreScrollPosition: () => void
  
  // CALLBACKS FOR INTERSECTION OBSERVER.
  onTopReached: () => void
}

/**
 * USAGE:
 * 
 * const scroll = useChatScroll(chatId, messageCount)
 * 
 * <ScrollArea ref={scroll.scrollContainerRef}>
 *   {messages.map(msg => <Message key={msg.id} />)}
 *   <div ref={scroll.scrollEndRef} />
 * </ScrollArea>
 * 
 * {scroll.showScrollToBottom && (
 *   <Button onClick={() => scroll.scrollToBottom()}>
 *     ↓ {scroll.unreadCount}
 *   </Button>
 * )}
 * 
 * BEHAVIOR:
 * - AUTO-SCROLL ON NEW MESSAGE IF isAtBottom === true.
 * - TRIGGER LOAD MORE WHEN isNearTop === true.
 * - SHOW "SCROLL TO BOTTOM" BUTTON WHEN NOT AT BOTTOM.
 * - DISPLAY UNREAD COUNT IN BUTTON.
 */
export declare function useChatScroll(
  chatId: EntityId | null,
  messageCount: number
): UseChatScrollReturn
