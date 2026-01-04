import { useState, useCallback, useEffect } from 'react'
import { chatService } from '@/services/chatService'
import { showError } from '@/utils/toast'
import type { Chat, Message } from '@/types/chat'

export const useChat = (selectedChatId: string | null) => {
  const [chats, setChats] = useState<Chat[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [sendingMessage, setSendingMessage] = useState(false)

  // FETCH ALL CHATS ON MOUNT.
  useEffect(() => {
    const fetchChats = async () => {
      try {
        setLoading(true)
        const data = await chatService.getChats()
        setChats(data)
      } catch (error) {
        showError('Failed to load chats')
        console.error('Error fetching chats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchChats()
  }, [])

  // FETCH MESSAGES WHEN CHAT IS SELECTED.
  useEffect(() => {
    if (!selectedChatId) {
      setMessages([])
      return
    }

    const fetchMessages = async () => {
      try {
        setLoading(true)
        const data = await chatService.getChatMessages(selectedChatId)
        setMessages(data)
        await chatService.markAsRead(selectedChatId)
      } catch (error) {
        showError('Failed to load messages')
        console.error('Error fetching messages:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMessages()
  }, [selectedChatId])

  const sendMessage = useCallback(
    async (text: string) => {
      if (!selectedChatId || !text.trim()) return

      const optimisticMessage: Message = {
        id: `temp-${Date.now()}`,
        text,
        sender: 'me',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'sending',
      }

      setMessages((prev) => [...prev, optimisticMessage])
      setSendingMessage(true)

      try {
        const newMessage = await chatService.sendMessage(selectedChatId, text)
        setMessages((prev) =>
          prev.map((msg) => (msg.id === optimisticMessage.id ? newMessage : msg))
        )
      } catch (error) {
        showError('Failed to send message')
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === optimisticMessage.id ? { ...msg, status: 'failed' } : msg
          )
        )
        console.error('Error sending message:', error)
      } finally {
        setSendingMessage(false)
      }
    },
    [selectedChatId]
  )

  return {
    chats,
    messages,
    loading,
    sendingMessage,
    sendMessage,
  }
}
