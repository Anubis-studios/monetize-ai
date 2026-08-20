import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, User, Sparkles } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

interface Message {
  id: string
  role: 'user' | 'agent'
  text: string
  timestamp: number
  provider?: string
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', role: 'agent', text: 'Hello! I'm MonetizeAI with real AI capabilities. I can help you build businesses, generate content, analyze markets, and automate tasks. What would you like to create today?', timestamp: Date.now(), provider: 'ai' }
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const token = useAuthStore(s => s.token)

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim()) return

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    }

    setMessages(prev => [...prev, userMsg])
    setInput('')
    setTyping(true)

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/ai/chat`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: input }),
      })
      const data = await res.json()

      const agentMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        text: data.response || 'I'm processing your request...',
        timestamp: Date.now(),
        provider: data.provider || 'fallback'
      }
      setMessages(prev => [...prev, agentMsg])
    } catch (e) {
      const agentMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        text: 'I'm currently offline. Please ensure the backend is running.',
        timestamp: Date.now(),
        provider: 'offline'
      }
      setMessages(prev => [...prev, agentMsg])
    }

    setTyping(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const getProviderColor = (provider?: string) => {
    switch(provider) {
      case 'ollama': return 'text-green-400'
      case 'openai': return 'text-blue-400'
      case 'fallback': return 'text-yellow-400'
      default: return 'text-gray-400'
    }
  }

  const getProviderLabel = (provider?: string) => {
    switch(provider) {
      case 'ollama': return 'Local AI'
      case 'openai': return 'OpenAI'
      case 'fallback': return 'Smart Mode'
      default: return 'AI'
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-120px)]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === 'agent' 
                  ? 'bg-gradient-to-br from-agent-teal to-agent-cyan' 
                  : 'bg-white/10'
              }`}>
                {msg.role === 'agent' ? <Bot size={16} className="text-black" /> : <User size={16} />}
              </div>
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                msg.role === 'agent'
                  ? 'glass-card rounded-tl-none'
                  : 'bg-agent-teal/20 rounded-tr-none border border-agent-teal/30'
              }`}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-gray-600">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {msg.role === 'agent' && msg.provider && (
                    <span className={`text-[10px] ${getProviderColor(msg.provider)}`}>
                      {getProviderLabel(msg.provider)}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {typing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-agent-teal to-agent-cyan flex items-center justify-center">
              <Bot size={16} className="text-black" />
            </div>
            <div className="glass-card rounded-2xl rounded-tl-none px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-agent-teal rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-agent-teal rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-agent-teal rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </motion.div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-agent-border bg-agent-dark/80 backdrop-blur-xl">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything..."
            className="flex-1 bg-white/5 border border-agent-border rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-agent-teal text-sm"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || typing}
            className="agent-button px-4 disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </div>
        <div className="flex items-center gap-1 mt-2 text-[10px] text-gray-600 justify-center">
          <Sparkles size={10} />
          <span>Powered by Real AI — Ollama / OpenAI / Smart Fallback</span>
        </div>
      </div>
    </div>
  )
}
