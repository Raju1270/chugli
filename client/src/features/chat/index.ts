/**
 * CHAT FEATURE EXPORTS.
 * CENTRAL EXPORT POINT FOR CHAT FUNCTIONALITY.
 */

// COMPONENTS.
export { default as ChatDashboard } from './components/ChatDashboard'

// STORES.
export { useChatUIStore } from './stores/chat-ui.store'
export { useChatRuntimeStore, startTypingCleanup } from './stores/chat-runtime.store'

// MODELS.
export type * from './models/chat.model'
export type * from './models/message.model'
export type * from './models/user.model'

// CONTRACTS.
export type * from './contracts/client-events'
export type * from './contracts/server-events'

// HOOK CONTRACTS (TYPES ONLY, IMPLEMENTATION REQUIRED).
export type * from './hooks/useChatList'
export type * from './hooks/useChatMessages'
export type * from './hooks/useChatComposer'
export type * from './hooks/useChatScroll'
export type * from './hooks/useChatPresence'
export type * from './hooks/useChatActions'
