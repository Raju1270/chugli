export interface Chat {
  id: string
  name: string
  avatar: string | null
  lastMessage: string
  timestamp: string
  unread: number
  online: boolean
}

export interface Message {
  id: string
  text: string
  sender: 'me' | 'them'
  timestamp: string
  status?: 'sending' | 'sent' | 'delivered' | 'read' | 'failed'
}

export interface ChatState {
  chats: Chat[]
  messages: Message[]
  loading: boolean
  error: string | null
}
