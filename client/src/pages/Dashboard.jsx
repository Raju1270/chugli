import { useState, useCallback, useMemo, useRef, useEffect } from "react"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { Search, MoreVertical, Paperclip, Smile, Mic, Plus, Send } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

// MOCK DATA - REPLACE WITH API CALLS IN PRODUCTION.
const MOCK_CHATS = [
  { id: "1", name: "John Doe", avatar: null, lastMessage: "Hey, how are you?", timestamp: "2:30 PM", unread: 2, online: true },
  { id: "2", name: "Jane Smith", avatar: null, lastMessage: "Meeting at 5?", timestamp: "1:15 PM", unread: 0, online: false },
  { id: "3", name: "Mike Wilson", avatar: null, lastMessage: "Thanks for your help!", timestamp: "Yesterday", unread: 0, online: true },
]

const MOCK_MESSAGES = [
  { id: "1", text: "Hello! How are you doing today?", sender: "them", timestamp: "12:30 PM" },
  { id: "2", text: "I'm great, thanks! What about you?", sender: "me", timestamp: "12:32 PM" },
  { id: "3", text: "Doing well! Want to grab lunch later?", sender: "them", timestamp: "12:35 PM" },
]

const Dashboard = () => {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedChatId, setSelectedChatId] = useState("1")
  const [messages, setMessages] = useState(MOCK_MESSAGES)
  const [messageInput, setMessageInput] = useState("")
  const messagesEndRef = useRef(null)

  // SCROLL TO BOTTOM ON NEW MESSAGES.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const filteredChats = useMemo(() => {
    if (!searchQuery.trim()) return MOCK_CHATS
    
    const query = searchQuery.toLowerCase()
    return MOCK_CHATS.filter(chat => 
      chat.name.toLowerCase().includes(query) || 
      chat.lastMessage.toLowerCase().includes(query)
    )
  }, [searchQuery])

  const selectedChat = useMemo(() => 
    MOCK_CHATS.find(chat => chat.id === selectedChatId), 
    [selectedChatId]
  )

  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value)
  }, [])

  const handleChatSelect = useCallback((chatId) => {
    setSelectedChatId(chatId)
    // TODO: FETCH MESSAGES FOR SELECTED CHAT.
  }, [])

  const handleSendMessage = useCallback(() => {
    if (!messageInput.trim()) return

    const newMessage = {
      id: Date.now().toString(),
      text: messageInput,
      sender: "me",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages(prev => [...prev, newMessage])
    setMessageInput("")
    
    // TODO: SEND MESSAGE TO SERVER VIA WEBSOCKET/API.
  }, [messageInput])

  const handleKeyPress = useCallback((e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }, [handleSendMessage])

  return (
    <div className="h-screen bg-background">
      <ResizablePanelGroup direction="horizontal" className="h-full">
        {/* LEFT PANEL: CHAT LIST */}
        <ResizablePanel defaultSize={30} minSize={25} maxSize={45}>
          <div className="flex h-full flex-col bg-background">
            <div className="flex items-center justify-between p-4">
              <h2 className="text-xl font-semibold">Chats</h2>
              <Button 
                variant="ghost" 
                size="icon"
                aria-label="Start new chat"
                onClick={() => {/* TODO: IMPLEMENT NEW CHAT MODAL. */}}
              >
                <Plus className="h-5 w-5" />
              </Button>
            </div>

            <Separator />

            <div className="p-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Search or start new chat"
                  className="pl-10 bg-muted/50 border-0"
                  aria-label="Search chats"
                />
              </div>
            </div>

            <ScrollArea className="flex-1">
              <div className="p-2">
                {filteredChats.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No chats found</p>
                  </div>
                ) : (
                  filteredChats.map((chat) => (
                    <button
                      key={chat.id}
                      onClick={() => handleChatSelect(chat.id)}
                      className={cn(
                        "w-full flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 cursor-pointer transition-colors",
                        selectedChatId === chat.id && "bg-accent"
                      )}
                      aria-label={`Chat with ${chat.name}`}
                    >
                      <div className="relative">
                        <Avatar>
                          <AvatarImage src={chat.avatar} alt={chat.name} />
                          <AvatarFallback>{chat.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        {chat.online && (
                          <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-background rounded-full" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 text-left">
                        <div className="flex justify-between items-baseline">
                          <p className="font-medium truncate">{chat.name}</p>
                          <span className="text-xs text-muted-foreground">{chat.timestamp}</span>
                        </div>
                        <div className="flex justify-between items-center gap-2">
                          <p className="text-sm text-muted-foreground truncate flex-1">
                            {chat.lastMessage}
                          </p>
                          {chat.unread > 0 && (
                            <span className="bg-primary text-primary-foreground text-xs rounded-full px-2 py-0.5 min-w-[20px] text-center">
                              {chat.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* RIGHT PANEL: CHAT MESSAGES */}
        <ResizablePanel defaultSize={70}>
          {selectedChat ? (
            <div className="flex h-full flex-col bg-muted/30">
              <div className="flex items-center justify-between p-4 bg-background border-b">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={selectedChat.avatar} alt={selectedChat.name} />
                    <AvatarFallback>{selectedChat.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{selectedChat.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedChat.online ? "Online" : "Offline"}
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

              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4 max-w-4xl mx-auto w-full">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "flex",
                        message.sender === "me" ? "justify-end" : "justify-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[70%] rounded-lg px-4 py-2 shadow-sm",
                          message.sender === "me"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        )}
                      >
                        <p>{message.text}</p>
                        <p className={cn(
                          "text-xs mt-1 text-right",
                          message.sender === "me" 
                            ? "opacity-70" 
                            : "text-muted-foreground"
                        )}>
                          {message.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              <div className="p-4 bg-background border-t">
                <div className="flex items-center gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    aria-label="Add emoji"
                    onClick={() => {/* TODO: IMPLEMENT EMOJI PICKER. */}}
                  >
                    <Smile className="h-5 w-5" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    aria-label="Attach file"
                    onClick={() => {/* TODO: IMPLEMENT FILE UPLOAD. */}}
                  >
                    <Paperclip className="h-5 w-5" />
                  </Button>

                  <Input
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message"
                    className="flex-1 bg-muted/50 border-0"
                    aria-label="Message input"
                  />

                  {messageInput.trim() ? (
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
                      onClick={() => {/* TODO: IMPLEMENT VOICE RECORDING. */}}
                    >
                      <Mic className="h-5 w-5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full bg-muted/30">
              <div className="text-center">
                <p className="text-xl font-semibold mb-2">No chat selected</p>
                <p className="text-muted-foreground">Select a chat to start messaging</p>
              </div>
            </div>
          )}
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}

export default Dashboard