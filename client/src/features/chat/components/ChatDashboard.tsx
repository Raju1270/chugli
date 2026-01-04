/**
 * CHAT DASHBOARD - PRODUCTION ARCHITECTURE.
 * 
 * DESIGN PRINCIPLES:
 * - UI COMPONENTS ONLY, NO BUSINESS LOGIC.
 * - STATE VIA HOOKS, NOT DIRECT IMPORTS.
 * - EVENT HANDLERS CALL HOOK ACTIONS.
 * - NO DIRECT API/SOCKET CALLS.
 * 
 * BACKEND INTEGRATION:
 * WHEN BACKEND IS READY, IMPLEMENT HOOKS IN /hooks/*.ts.
 * NO CHANGES TO THIS FILE REQUIRED.
 */

import React, { type FC, useEffect } from 'react'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable'
import { Search, MoreVertical, Paperclip, Smile, Mic, Plus, Send, Check, CheckCheck, ArrowDown } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { useChatUIStore } from '@/features/chat/stores/chat-ui.store'
import { useChatRuntimeStore } from '@/features/chat/stores/chat-runtime.store'
import { showError } from '@/utils/toast'

/**
 * MOCK DATA FOR RENDERING WITHOUT BACKEND.
 * WILL BE REPLACED BY HOOK DATA WHEN IMPLEMENTED.
 */
const MOCK_CHATS = [
  { id: '1', type: 'direct' as const, name: 'John Doe', avatar: null, lastMessageText: 'Hey, how are you?', lastMessageAt: Date.now(), unreadCount: 2, hasMentions: false, isPinned: false, isMuted: false, isTyping: false, isOnline: true },
  { id: '2', type: 'group' as const, name: 'Team Chat', avatar: null, lastMessageText: 'Meeting at 5?', lastMessageAt: Date.now() - 3600000, unreadCount: 0, hasMentions: false, isPinned: true, isMuted: false, isTyping: false, isOnline: false },
  { id: '3', type: 'direct' as const, name: 'Mike Wilson', avatar: null, lastMessageText: 'Thanks!', lastMessageAt: Date.now() - 86400000, unreadCount: 0, hasMentions: false, isPinned: false, isMuted: false, isTyping: false, isOnline: true },
]

const MOCK_GROUPED_MESSAGES = [
  {
    date: 'TODAY',
    messages: [
      {
        senderId: '2',
        senderName: 'John Doe',
        senderAvatar: null,
        messages: [
          { id: '1', chatId: '1', senderId: '2', type: 'text' as const, content: 'Hello! How are you doing today?', status: 'read' as const, createdAt: Date.now() - 7200000, readBy: [] },
        ],
      },
      {
        senderId: 'me',
        senderName: 'You',
        senderAvatar: null,
        messages: [
          { id: '2', chatId: '1', senderId: 'me', type: 'text' as const, content: "I'm great, thanks! What about you?", status: 'delivered' as const, createdAt: Date.now() - 7000000, deliveredTo: ['2'] },
          { id: '3', chatId: '1', senderId: 'me', type: 'text' as const, content: 'Want to grab lunch later?', status: 'sent' as const, createdAt: Date.now() - 6900000 },
        ],
      },
    ],
  },
]

/**
 * FORMAT TIMESTAMP FOR CHAT LIST.
 */
const formatTimestamp = (timestamp: number): string => {
  const diff = Date.now() - timestamp
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m`
  if (hours < 24) return `${hours}h`
  if (days < 7) return `${days}d`
  return new Date(timestamp).toLocaleDateString()
}

/**
 * FORMAT TIME FOR MESSAGE.
 */
const formatMessageTime = (timestamp: number): string => {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

/**
 * MESSAGE STATUS ICON COMPONENT.
 */
const MessageStatusIcon: FC<{ status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed' }> = ({ status }) => {
  switch (status) {
    case 'sent':
      return <Check className="h-3 w-3" />
    case 'delivered':
    case 'read':
      return <CheckCheck className="h-3 w-3" />
    case 'failed':
      return <span className="text-xs">!</span>
    default:
      return null
  }
}

/**
 * MAIN DASHBOARD COMPONENT.
 */
const ChatDashboard: FC = () => {
  // ZUSTAND STORES.
  const {
    selectedChatId,
    selectChat,
    searchQuery,
    setSearchQuery,
    saveDraft,
    getDraft,
  } = useChatUIStore()
  
  const {
    connectionState,
    getTypingUsers,
    getPendingMessages,
  } = useChatRuntimeStore()

  // HOOK CONTRACTS (NOT YET IMPLEMENTED).
  // const { filteredChats, isLoading } = useChatList()
  // const { groupedMessages, loadOlderMessages } = useChatMessages(selectedChatId)
  // const composer = useChatComposer(selectedChatId)
  // const scroll = useChatScroll(selectedChatId, messages.length)
  // const presence = useChatPresence()
  // const actions = useChatActions()

  // TEMPORARY: USE MOCK DATA UNTIL HOOKS IMPLEMENTED.
  const filteredChats = MOCK_CHATS.filter(chat =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.lastMessageText.toLowerCase().includes(searchQuery.toLowerCase())
  )
  
  const selectedChat = MOCK_CHATS.find(c => c.id === selectedChatId)
  const groupedMessages = MOCK_GROUPED_MESSAGES
  
  // COMPOSER STATE (TEMPORARY).
  const draft = selectedChatId ? getDraft(selectedChatId) : undefined
  const [composerContent, setComposerContent] = React.useState(draft?.content || '')
  
  // UPDATE DRAFT ON CONTENT CHANGE.
  useEffect(() => {
    if (selectedChatId && composerContent) {
      saveDraft(selectedChatId, composerContent)
    }
  }, [composerContent, selectedChatId, saveDraft])

  /**
   * HANDLE SEND MESSAGE.
   * WHEN HOOKS IMPLEMENTED: composer.send()
   */
  const handleSendMessage = () => {
    if (!composerContent.trim() || !selectedChatId) return
    
    // FUTURE: composer.send()
    console.log('[TODO] Send message:', composerContent)
    setComposerContent('')
    showError('Backend not connected. Message not sent.')
  }

  /**
   * HANDLE KEY PRESS.
   */
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  /**
   * HANDLE CHAT SELECTION.
   */
  const handleSelectChat = (chatId: string) => {
    selectChat(chatId)
    // FUTURE: LOAD DRAFT.
    const chatDraft = getDraft(chatId)
    setComposerContent(chatDraft?.content || '')
  }

  return (
    <div className="h-screen bg-background overflow-hidden">
      {/* CONNECTION STATUS BANNER */}
      {connectionState !== 'connected' && (
        <div className="bg-yellow-500/10 border-b border-yellow-500/20 px-4 py-2 text-center text-sm">
          {connectionState === 'connecting' && '🔄 Connecting...'}
          {connectionState === 'reconnecting' && '🔄 Reconnecting...'}
          {connectionState === 'disconnected' && '⚠️ Disconnected. Trying to reconnect...'}
          {connectionState === 'failed' && '❌ Connection failed. Please refresh.'}
        </div>
      )}

      <ResizablePanelGroup direction="horizontal" className="h-full">
        {/* LEFT PANEL: CHAT LIST */}
        <ResizablePanel defaultSize={30} minSize={20} maxSize={45} className="hidden md:block">
          <div className="flex h-full flex-col bg-background border-r">
            {/* HEADER */}
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-semibold">Chats</h2>
              <Button 
                variant="ghost" 
                size="icon"
                aria-label="Start new chat"
                onClick={() => showError('Feature coming soon')}
              >
                <Plus className="h-5 w-5" />
              </Button>
            </div>

            {/* SEARCH */}
            <div className="p-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chats"
                  className="pl-10 bg-muted/50 border-0"
                  aria-label="Search chats"
                />
              </div>
            </div>

            {/* CHAT LIST */}
            <ScrollArea className="flex-1">
              {/* LOADING STATE */}
              {false && ( // REPLACE WITH: isLoading
                <div className="p-2 space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center gap-3 p-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* EMPTY STATE */}
              {filteredChats.length === 0 ? (
                <div className="text-center py-8 px-4 text-muted-foreground">
                  <p className="text-sm">No chats found</p>
                  {searchQuery && (
                    <Button 
                      variant="link" 
                      size="sm"
                      onClick={() => setSearchQuery('')}
                      className="mt-2"
                    >
                      Clear search
                    </Button>
                  )}
                </div>
              ) : (
                <div className="p-2">
                  {filteredChats.map((chat) => {
                    const isSelected = selectedChatId === chat.id
                    // FUTURE: const isTyping = getTypingUsers(chat.id).length > 0
                    const isTyping = false
                    
                    return (
                      <button
                        key={chat.id}
                        onClick={() => handleSelectChat(chat.id)}
                        className={cn(
                          'w-full flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors',
                          isSelected && 'bg-accent'
                        )}
                        aria-label={`Chat with ${chat.name}`}
                        aria-current={isSelected ? 'true' : undefined}
                      >
                        {/* AVATAR WITH ONLINE STATUS */}
                        <div className="relative flex-shrink-0">
                          <Avatar>
                            <AvatarImage src={chat.avatar || undefined} alt={chat.name} />
                            <AvatarFallback>{chat.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          {chat.isOnline && (
                            <span 
                              className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-background rounded-full"
                              aria-label="Online"
                            />
                          )}
                          {chat.isPinned && (
                            <span className="absolute -top-1 -right-1 text-xs">📌</span>
                          )}
                        </div>

                        {/* CHAT INFO */}
                        <div className="flex-1 min-w-0 text-left">
                          <div className="flex justify-between items-baseline gap-2">
                            <p className="font-medium truncate">{chat.name}</p>
                            <span className="text-xs text-muted-foreground flex-shrink-0">
                              {formatTimestamp(chat.lastMessageAt)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center gap-2">
                            <p className="text-sm text-muted-foreground truncate flex-1">
                              {isTyping ? (
                                <span className="text-primary italic">typing...</span>
                              ) : (
                                chat.lastMessageText
                              )}
                            </p>
                            {chat.unreadCount > 0 && (
                              <Badge 
                                variant={chat.hasMentions ? 'destructive' : 'default'}
                                className="flex-shrink-0"
                                aria-label={`${chat.unreadCount} unread messages`}
                              >
                                {chat.unreadCount > 99 ? '99+' : chat.unreadCount}
                              </Badge>
                            )}
                            {chat.isMuted && (
                              <span className="text-xs">🔕</span>
                            )}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </ScrollArea>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle className="hidden md:flex" />

        {/* RIGHT PANEL: CHAT MESSAGES */}
        <ResizablePanel defaultSize={70} minSize={30}>
          {selectedChat ? (
            <div className="flex h-full flex-col bg-muted/30">
              {/* CHAT HEADER */}
              <div className="flex items-center justify-between p-4 bg-background border-b">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={selectedChat.avatar || undefined} alt={selectedChat.name} />
                    <AvatarFallback>{selectedChat.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{selectedChat.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedChat.isOnline ? 'Online' : 'Offline'}
                      {/* FUTURE: presence.getLastSeen(selectedChat.id) */}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" aria-label="Search in chat">
                    <Search className="h-5 w-5" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label="More options">
                    <MoreVertical className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {/* MESSAGES AREA */}
              <ScrollArea className="flex-1 p-4">
                {/* FUTURE: scroll.scrollContainerRef */}
                <div className="space-y-6 max-w-4xl mx-auto w-full">
                  {groupedMessages.map((group, groupIdx) => (
                    <div key={groupIdx} className="space-y-4">
                      {/* DATE SEPARATOR */}
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-px bg-border" />
                        <span className="text-xs text-muted-foreground px-2">
                          {group.date}
                        </span>
                        <div className="flex-1 h-px bg-border" />
                      </div>

                      {/* MESSAGE CLUSTERS */}
                      {group.messages.map((cluster, clusterIdx) => (
                        <div key={clusterIdx} className={cn(
                          'flex gap-2',
                          cluster.senderId === 'me' ? 'justify-end' : 'justify-start'
                        )}>
                          {/* AVATAR FOR RECEIVED MESSAGES */}
                          {cluster.senderId !== 'me' && (
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={cluster.senderAvatar || undefined} />
                              <AvatarFallback>{cluster.senderName.substring(0, 2)}</AvatarFallback>
                            </Avatar>
                          )}

                          {/* MESSAGE GROUP */}
                          <div className={cn(
                            'flex flex-col gap-1 max-w-[70%]',
                            cluster.senderId === 'me' ? 'items-end' : 'items-start'
                          )}>
                            {cluster.messages.map((message, msgIdx) => (
                              <div
                                key={message.id}
                                className={cn(
                                  'rounded-lg px-4 py-2 shadow-sm break-words animate-in fade-in-50 duration-300',
                                  cluster.senderId === 'me'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted',
                                  message.status === 'failed' && 'opacity-60 border-2 border-destructive'
                                )}
                              >
                                <p className="whitespace-pre-wrap">{message.content}</p>
                                <div className={cn(
                                  'flex items-center gap-1 text-xs mt-1 justify-end',
                                  cluster.senderId === 'me' 
                                    ? 'opacity-70' 
                                    : 'text-muted-foreground'
                                )}>
                                  <span>{formatMessageTime(message.createdAt)}</span>
                                  {cluster.senderId === 'me' && (
                                    <MessageStatusIcon status={message.status} />
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}

                  {/* TYPING INDICATOR */}
                  {false && ( // FUTURE: getTypingUsers(selectedChatId).length > 0
                    <div className="flex justify-start">
                      <div className="bg-muted rounded-lg px-4 py-2">
                        <div className="flex gap-1">
                          <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SCROLL END MARKER */}
                  <div /> {/* FUTURE: ref={scroll.scrollEndRef} */}
                </div>
              </ScrollArea>

              {/* SCROLL TO BOTTOM BUTTON */}
              {false && ( // FUTURE: scroll.showScrollToBottom
                <div className="absolute bottom-24 right-8">
                  <Button 
                    size="icon"
                    className="rounded-full shadow-lg"
                    onClick={() => {/* FUTURE: scroll.scrollToBottom() */}}
                  >
                    <ArrowDown className="h-5 w-5" />
                    {/* FUTURE: {scroll.unreadCount > 0 && <Badge>{scroll.unreadCount}</Badge>} */}
                  </Button>
                </div>
              )}

              {/* MESSAGE INPUT */}
              <div className="p-4 bg-background border-t">
                <div className="flex items-center gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    aria-label="Add emoji"
                    onClick={() => showError('Feature coming soon')}
                  >
                    <Smile className="h-5 w-5" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    aria-label="Attach file"
                    onClick={() => showError('Feature coming soon')}
                  >
                    <Paperclip className="h-5 w-5" />
                  </Button>

                  <Input
                    value={composerContent}
                    onChange={(e) => setComposerContent(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="flex-1 bg-muted/50 border-0"
                    aria-label="Message input"
                    maxLength={4000}
                  />

                  {composerContent.trim() ? (
                    <Button 
                      size="icon"
                      onClick={handleSendMessage}
                      aria-label="Send message"
                    >
                      <Send className="h-5 w-5" />
                    </Button>
                  ) : (
                    <Button 
                      variant="ghost" 
                      size="icon"
                      aria-label="Voice message"
                      onClick={() => showError('Feature coming soon')}
                    >
                      <Mic className="h-5 w-5" />
                    </Button>
                  )}
                </div>
                {composerContent.length > 3800 && (
                  <p className="text-xs text-muted-foreground mt-2 text-right">
                    {4000 - composerContent.length} characters remaining
                  </p>
                )}
              </div>
            </div>
          ) : (
            /* EMPTY STATE */
            <div className="flex items-center justify-center h-full bg-muted/30">
              <div className="text-center max-w-md px-4">
                <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <Search className="w-12 h-12 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No chat selected</h3>
                <p className="text-muted-foreground">
                  Select a chat from the list to start messaging
                </p>
              </div>
            </div>
          )}
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}

export default ChatDashboard
