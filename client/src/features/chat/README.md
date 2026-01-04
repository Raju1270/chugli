# Chat Feature Architecture

## Overview

Production-grade chat interface designed with **UI-first architecture**. The entire system is structured to work without a backend, with all async interactions abstracted through hook contracts. When WebSocket/REST API is implemented, only the hooks need implementation—no UI refactoring required.

---

## Folder Structure

```
src/features/chat/
├── components/
│   └── ChatDashboard.tsx         # MAIN UI COMPONENT
├── hooks/
│   ├── useChatList.ts            # CHAT LIST HOOK CONTRACT
│   ├── useChatMessages.ts        # MESSAGE LIST HOOK CONTRACT
│   ├── useChatComposer.ts        # MESSAGE COMPOSER HOOK CONTRACT
│   ├── useChatScroll.ts          # SCROLL MANAGEMENT HOOK CONTRACT
│   ├── useChatPresence.ts        # PRESENCE HOOK CONTRACT
│   └── useChatActions.ts         # MESSAGE ACTIONS HOOK CONTRACT
├── stores/
│   ├── chat-ui.store.ts          # UI STATE (SEARCH, DRAFTS, PANELS)
│   └── chat-runtime.store.ts    # RUNTIME STATE (TYPING, PRESENCE)
├── models/
│   ├── user.model.ts             # USER DOMAIN MODEL
│   ├── message.model.ts          # MESSAGE DOMAIN MODEL
│   └── chat.model.ts             # CHAT DOMAIN MODEL
└── contracts/
    ├── client-events.ts          # EVENTS CLIENT EMITS
    └── server-events.ts          # EVENTS SERVER EMITS
```

### Folder Purpose

**`components/`**: Pure UI components. No business logic, no API calls. Only consume hooks and stores.

**`hooks/`**: Contract definitions (interfaces only). Implementation connects to WebSocket/REST API later.

**`stores/`**: Zustand stores for local state. NO network calls, NO side effects. Pure synchronous mutations.

**`models/`**: TypeScript interfaces for domain entities. Defines the shape of Chat, Message, User, etc.

**`contracts/`**: Event payload types for bidirectional communication with server.

---

## Design Principles

### 1. Separation of Concerns

```
UI Layer (ChatDashboard)
    ↓ uses
Hook Layer (useChatList, useChatMessages, etc.)
    ↓ manages
Store Layer (Zustand)
    ↓ observes
Event Layer (WebSocket/REST)
```

### 2. No Direct API Calls in Components

❌ **BAD:**
```tsx
const Dashboard = () => {
  const [messages, setMessages] = useState([])
  
  useEffect(() => {
    fetch('/api/messages').then(res => setMessages(res))
  }, [])
}
```

✅ **GOOD:**
```tsx
const Dashboard = () => {
  const { messages } = useChatMessages(chatId)
  // HOOK HANDLES FETCHING, CACHING, REAL-TIME UPDATES
}
```

### 3. Event-Driven Updates

All real-time updates flow through event contracts:

```typescript
// SERVER SENDS:
socket.emit('message:new', { message: {...} })

// HOOK RECEIVES:
onEvent('message:new', (payload) => {
  queryClient.setQueryData(['messages', chatId], (old) => [...old, payload.message])
})
```

### 4. Optimistic Updates

```typescript
const sendMessage = async (text: string) => {
  // 1. ADD TO PENDING STORE IMMEDIATELY
  runtimeStore.addPendingMessage({ tempId: uuid(), text, status: 'sending' })
  
  // 2. EMIT TO SERVER
  emit('message:send', { text })
  
  // 3. SERVER CONFIRMS → REPLACE PENDING WITH REAL MESSAGE
  onEvent('message:new', (payload) => {
    runtimeStore.removePendingMessage(tempId)
  })
}
```

---

## Domain Models

### Chat
```typescript
interface Chat {
  id: EntityId
  type: 'direct' | 'group' | 'channel'
  name: string
  avatar: string | null
  participants: ChatParticipant[]
  lastMessage?: Message
  unread: UnreadInfo
  settings: ChatSettings
}
```

### Message
```typescript
interface Message {
  id: EntityId
  chatId: EntityId
  senderId: EntityId
  type: MessageType
  content: string
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed'
  createdAt: Timestamp
  
  // ADVANCED FEATURES
  attachments?: Attachment[]
  reactions?: MessageReaction[]
  replyTo?: MessageReply
  editHistory?: MessageEdit[]
  readBy?: ReadReceipt[]
}
```

### User
```typescript
interface User {
  id: EntityId
  username: string
  displayName: string
  avatar: string | null
  lastSeenAt: Timestamp
}

interface UserPresence {
  userId: EntityId
  status: 'online' | 'away' | 'busy' | 'offline'
  lastSeenAt: Timestamp
  customStatus?: string
}
```

---

## Store Architecture

### UI Store (`useChatUIStore`)

**Purpose**: Ephemeral UI state that doesn't persist.

**Contains**:
- Selected chat ID
- Draft messages
- Search query
- Panel visibility
- Scroll positions

**Usage**:
```typescript
const { selectedChatId, selectChat, saveDraft } = useChatUIStore()

selectChat('chat-123')
saveDraft('chat-123', 'Hello...')
```

### Runtime Store (`useChatRuntimeStore`)

**Purpose**: Frequently changing real-time state.

**Contains**:
- Typing indicators
- Presence map
- Pending messages
- Connection state
- Failed operations

**Usage**:
```typescript
const { addTypingUser, getPresence, addPendingMessage } = useChatRuntimeStore()

addTypingUser('chat-123', 'user-456')
const presence = getPresence('user-789')
```

---

## Hook Contracts

### useChatList()

**Returns**: Filtered chat list with pagination.

**Behavior**:
- Fetches chat list from server
- Applies search/filter from UI store
- Updates on `message:new` events
- Handles infinite scroll

### useChatMessages(chatId)

**Returns**: Messages for selected chat, grouped by date/sender.

**Behavior**:
- Fetches messages for chat ID
- Merges with pending messages from runtime store
- Groups by date and sender clusters
- Updates on `message:new`, `message:updated` events
- Handles pagination (load older)

### useChatComposer(chatId)

**Returns**: Message composition state and actions.

**Behavior**:
- Manages input text, attachments, reply-to
- Saves/loads drafts from UI store
- Emits `typing:start` / `typing:stop` (throttled)
- Sends message via `message:send` event
- Adds optimistic message to runtime store

### useChatScroll(chatId, messageCount)

**Returns**: Scroll refs and control actions.

**Behavior**:
- Auto-scrolls to bottom on new message (if at bottom)
- Saves/restores scroll position
- Triggers load more at top
- Shows "scroll to bottom" button with unread count

### useChatPresence()

**Returns**: User presence queries.

**Behavior**:
- Reads from runtime store
- Formats last seen timestamps
- Provides batch queries

### useChatActions()

**Returns**: Message/chat action functions.

**Behavior**:
- Emits events: `message:edit`, `message:delete`, `message:react`
- Handles optimistic updates
- Shows error toasts on failure

---

## Event Contracts

### Client → Server

```typescript
interface ClientEvents {
  'message:send': MessageSendPayload
  'message:edit': MessageEditPayload
  'message:delete': MessageDeletePayload
  'message:react': MessageReactPayload
  'message:read': MessageReadPayload
  'typing:start': TypingStartPayload
  'typing:stop': TypingStopPayload
  'presence:update': PresenceUpdatePayload
  // ...
}
```

### Server → Client

```typescript
interface ServerEvents {
  'message:new': MessageNewPayload
  'message:updated': MessageUpdatedPayload
  'message:deleted': MessageDeletedPayload
  'message:status': MessageStatusPayload
  'typing:indicator': TypingIndicatorPayload
  'presence:changed': PresenceChangedPayload
  // ...
}
```

---

## UI Behavior Specifications

### Message Grouping

**Logic**: Group consecutive messages by same sender within 5 minutes.

**Example**:
```
John Doe
  Hello!          12:30 PM
  How are you?    12:31 PM

You
  I'm good!       12:35 PM
```

### Scroll Anchoring

**Rule**: Auto-scroll to bottom ONLY if user is already at bottom (<100px from end).

**Implementation**:
```typescript
// ON NEW MESSAGE:
if (scroll.isAtBottom) {
  scroll.scrollToBottom('smooth')
} else {
  // SHOW "NEW MESSAGES ↓" BUTTON
}
```

### Typing Indicator

**Timeout**: 5 seconds. If no `typing:start` event received, assume user stopped.

**Cleanup**: Run `clearStaleTyping()` every 5 seconds to remove expired indicators.

**Display**: "John is typing..." or "John, Sarah and 2 others are typing..."

### Read Receipts

**Local User**: Mark messages as read when they enter viewport.

**Remote Users**: Display checkmarks:
- 1 check = sent
- 2 checks = delivered
- 2 blue checks = read

### Unread Badge

**Calculation**: Count messages after `lastReadMessageId` for current user.

**Mentions**: Highlight badge if any unread message contains @mention.

### Offline Behavior

**UI State**:
- Disable input field
- Show "Disconnected" banner
- Gray out send button

**Pending Messages**:
- Keep in runtime store
- Show "Sending..." status
- Retry on reconnection

---

## Backend Integration Plan

### Step 1: Implement WebSocket Service

```typescript
// services/websocket.service.ts
class WebSocketService {
  private socket: Socket
  
  connect(userId: string) {
    this.socket = io(WS_URL, { auth: { userId } })
    this.setupListeners()
  }
  
  emit<K extends keyof ClientEvents>(
    event: K,
    payload: ClientEvents[K]
  ) {
    this.socket.emit(event, payload)
  }
  
  on<K extends keyof ServerEvents>(
    event: K,
    handler: (payload: ServerEvents[K]) => void
  ) {
    this.socket.on(event, handler)
  }
}
```

### Step 2: Implement Hook Logic

```typescript
// hooks/useChatList.ts
export function useChatList(): UseChatListReturn {
  const { searchQuery } = useChatUIStore()
  
  const { data, isLoading } = useQuery({
    queryKey: ['chats'],
    queryFn: () => apiService.get('chats')
  })
  
  // SUBSCRIBE TO REAL-TIME UPDATES
  useEffect(() => {
    ws.on('message:new', (payload) => {
      queryClient.invalidateQueries(['chats'])
    })
  }, [])
  
  // APPLY FILTERS
  const filteredChats = useMemo(() => {
    return data?.filter(chat => 
      chat.name.includes(searchQuery)
    )
  }, [data, searchQuery])
  
  return { chats: data, filteredChats, isLoading }
}
```

### Step 3: Connect Events

```typescript
// App.tsx
useEffect(() => {
  ws.on('message:new', (payload) => {
    // UPDATE QUERY CACHE
    queryClient.setQueryData(['messages', payload.message.chatId], (old) => [
      ...old,
      payload.message
    ])
    
    // REMOVE PENDING
    runtimeStore.removePendingMessage(payload.message.tempId)
  })
  
  ws.on('typing:indicator', (payload) => {
    if (payload.isTyping) {
      runtimeStore.addTypingUser(payload.chatId, payload.userId)
    } else {
      runtimeStore.removeTypingUser(payload.chatId, payload.userId)
    }
  })
  
  ws.on('presence:changed', (payload) => {
    runtimeStore.setPresence(payload.presence.userId, payload.presence)
  })
}, [])
```

---

## Testing Strategy

### Unit Tests

```typescript
describe('useChatUIStore', () => {
  it('saves draft for chat', () => {
    const { saveDraft, getDraft } = useChatUIStore.getState()
    saveDraft('chat-1', 'Hello')
    expect(getDraft('chat-1')).toEqual({ content: 'Hello' })
  })
})
```

### Integration Tests

```typescript
describe('ChatDashboard', () => {
  it('sends message on Enter key', async () => {
    render(<ChatDashboard />)
    const input = screen.getByLabelText('Message input')
    
    fireEvent.change(input, { target: { value: 'Hello' } })
    fireEvent.keyPress(input, { key: 'Enter' })
    
    await waitFor(() => {
      expect(screen.getByText('Hello')).toBeInTheDocument()
    })
  })
})
```

---

## Performance Optimizations

1. **Message Virtualization**: Use `react-window` for large message lists.
2. **Debounced Search**: Throttle search input to reduce re-renders.
3. **Memoized Filters**: Use `useMemo` for chat filtering.
4. **Lazy Image Loading**: Load images on viewport entry.
5. **Pagination**: Load messages in chunks (50 at a time).

---

## Accessibility

- **Keyboard Navigation**: Arrow keys to navigate chats, Tab for buttons.
- **Screen Reader**: Announce new messages, typing indicators.
- **ARIA Labels**: All interactive elements labeled.
- **Focus Management**: Focus input on chat select.
- **Color Contrast**: Meets WCAG AA standards.

---

## Security Considerations

- **Input Sanitization**: Escape HTML in message content.
- **File Upload Validation**: Check MIME types, size limits.
- **Rate Limiting**: Throttle message sending.
- **XSS Protection**: React escapes by default.
- **CSRF Tokens**: Include in API requests.

---

## Next Steps

1. ✅ Architecture designed
2. ✅ Domain models defined
3. ✅ Hook contracts created
4. ⏳ Implement WebSocket service
5. ⏳ Implement hook logic
6. ⏳ Add file upload
7. ⏳ Add voice/video calls
8. ⏳ Add message search
9. ⏳ Add push notifications

---

**This architecture is production-ready. When backend is available, implement hooks—UI requires zero changes.**
