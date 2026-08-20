import { create } from 'zustand'

interface Business {
  id: string
  name: string
  type: string
  status: string
  revenue: number
  profit: number
  automation: number
  roi: number
}

interface Skill {
  level: string
  experience: number
  max_experience: number
  capabilities: string[]
}

interface AgentState {
  agentName: string
  agentLevel: string
  totalExperience: number
  awareness: number
  status: string
  uptime: number
  businesses: Business[]
  skills: Record<string, Skill>
  totalRevenue: number
  totalProfit: number
  activeBusinesses: number
  memoryCount: number
  insights: string[]
  suggestions: any[]
  isConnected: boolean
  ws: WebSocket | null

  setAgentData: (data: any) => void
  connectWebSocket: () => void
  disconnectWebSocket: () => void
  executeTask: (businessId: string, taskType: string) => void
  sendChat: (message: string) => Promise<string>
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws'

export const useAgentStore = create<AgentState>((set, get) => ({
  agentName: 'MonetizeAI',
  agentLevel: 'NOVICE',
  totalExperience: 0,
  awareness: 0,
  status: 'idle',
  uptime: 0,
  businesses: [],
  skills: {},
  totalRevenue: 0,
  totalProfit: 0,
  activeBusinesses: 0,
  memoryCount: 0,
  insights: [],
  suggestions: [],
  isConnected: false,
  ws: null,

  setAgentData: (data) => {
    if (data.agent) {
      set({
        agentName: data.agent.name,
        agentLevel: data.agent.level,
        totalExperience: data.agent.total_experience,
        awareness: data.agent.awareness_level,
        status: data.agent.status,
        uptime: data.agent.uptime_seconds,
      })
    }
    if (data.businesses) {
      const businesses = Object.entries(data.businesses).map(([id, b]: [string, any]) => ({
        id,
        ...b,
      }))
      set({ 
        businesses,
        totalRevenue: businesses.reduce((sum, b) => sum + b.revenue, 0),
        totalProfit: businesses.reduce((sum, b) => sum + b.profit, 0),
        activeBusinesses: businesses.filter(b => b.status === 'active').length,
      })
    }
    if (data.skills) set({ skills: data.skills })
    if (data.memory) set({ memoryCount: data.memory.total_memories })
    if (data.insights) set({ insights: data.insights })
    if (data.suggestions) set({ suggestions: data.suggestions })
  },

  connectWebSocket: () => {
    const ws = new WebSocket(WS_URL)

    ws.onopen = () => {
      set({ isConnected: true, ws })
      ws.send(JSON.stringify({ action: 'get_status' }))
    }

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'status') {
        get().setAgentData(data.data)
      }
    }

    ws.onclose = () => {
      set({ isConnected: false, ws: null })
      setTimeout(() => get().connectWebSocket(), 3000)
    }

    ws.onerror = () => {
      ws.close()
    }
  },

  disconnectWebSocket: () => {
    const { ws } = get()
    if (ws) {
      ws.close()
      set({ ws: null, isConnected: false })
    }
  },

  executeTask: async (businessId, taskType) => {
    try {
      const res = await fetch(`${API_URL}/api/task/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ business_id: businessId, task_type: taskType }),
      })
      return await res.json()
    } catch (e) {
      console.error('Task execution failed:', e)
    }
  },

  sendChat: async (message) => {
    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
      const data = await res.json()
      return data.response || 'No response'
    } catch (e) {
      return 'Connection error. Please check your network.'
    }
  },
}))
