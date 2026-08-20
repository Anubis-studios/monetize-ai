import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Brain, Search, Clock, Tag } from 'lucide-react'

interface MemoryItem {
  id: string
  category: string
  content: any
  importance: number
  timestamp: number
}

export default function Memory() {
  const [memories, setMemories] = useState<MemoryItem[]>([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchMemories = async (searchQuery: string = '') => {
    setLoading(true)
    try {
      const url = searchQuery 
        ? `http://localhost:8000/api/memory/recall?query=${encodeURIComponent(searchQuery)}&limit=20`
        : 'http://localhost:8000/api/memory/recall?query=all&limit=20'
      const res = await fetch(url)
      const data = await res.json()
      setMemories(data.memories || [])
    } catch (e) {
      // Demo data
      setMemories([
        { id: '1', category: 'milestone', content: { event: 'agent_initialized', name: 'MonetizeAI' }, importance: 1.0, timestamp: Date.now() / 1000 },
        { id: '2', category: 'business', content: { event: 'business_created', name: 'Freelance Writing' }, importance: 0.8, timestamp: Date.now() / 1000 - 3600 },
        { id: '3', category: 'learning', content: { event: 'self_learning', learning: 'Discovered new zero-cost marketing channel' }, importance: 0.8, timestamp: Date.now() / 1000 - 7200 },
      ])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchMemories()
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchMemories(query)
  }

  const categoryColors: Record<string, string> = {
    milestone: 'bg-agent-gold/20 text-agent-gold',
    business: 'bg-agent-teal/20 text-agent-teal',
    learning: 'bg-agent-cyan/20 text-agent-cyan',
    task: 'bg-agent-blue/20 text-agent-blue',
    creation: 'bg-agent-purple/20 text-agent-purple',
    conversation: 'bg-pink-500/20 text-pink-400',
    general: 'bg-gray-500/20 text-gray-400',
  }

  const formatTime = (timestamp: number) => {
    const diff = Date.now() / 1000 - timestamp
    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return `${Math.floor(diff / 86400)}d ago`
  }

  return (
    <div className="p-4 space-y-4">
      <div className="text-center py-4">
        <h1 className="text-2xl font-bold gradient-text">Memory Bank</h1>
        <p className="text-sm text-gray-400 mt-1">Integrated short-term + long-term + episodic memory</p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Search memories..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="w-full bg-white/5 border border-agent-border rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-agent-teal"
        />
      </form>

      {/* Memory Stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="glass-card rounded-lg p-3 text-center">
          <Brain className="w-4 h-4 text-agent-teal mx-auto mb-1" />
          <div className="text-lg font-bold">{memories.length}</div>
          <div className="text-[10px] text-gray-500">Total</div>
        </div>
        <div className="glass-card rounded-lg p-3 text-center">
          <Tag className="w-4 h-4 text-agent-cyan mx-auto mb-1" />
          <div className="text-lg font-bold">{new Set(memories.map(m => m.category)).size}</div>
          <div className="text-[10px] text-gray-500">Categories</div>
        </div>
        <div className="glass-card rounded-lg p-3 text-center">
          <Clock className="w-4 h-4 text-agent-purple mx-auto mb-1" />
          <div className="text-lg font-bold">{(memories.reduce((s, m) => s + m.importance, 0) / Math.max(memories.length, 1) * 100).toFixed(0)}%</div>
          <div className="text-[10px] text-gray-500">Avg Importance</div>
        </div>
      </div>

      {/* Memory List */}
      <div className="space-y-2">
        {loading && (
          <div className="text-center py-8 text-gray-500">
            <div className="w-8 h-8 border-2 border-agent-teal border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Recalling memories...
          </div>
        )}

        {memories.map((mem, i) => (
          <motion.div
            key={mem.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card rounded-xl p-4 hover:bg-white/5 transition-colors"
          >
            <div className="flex items-start justify-between mb-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${categoryColors[mem.category] || categoryColors.general}`}>
                {mem.category}
              </span>
              <span className="text-xs text-gray-600 flex items-center gap-1">
                <Clock size={10} />
                {formatTime(mem.timestamp)}
              </span>
            </div>

            <div className="text-sm text-gray-300">
              {typeof mem.content === 'string' 
                ? mem.content 
                : JSON.stringify(mem.content, null, 2).slice(0, 200)}
            </div>

            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 h-1 bg-agent-border rounded-full overflow-hidden">
                <div 
                  className="h-full bg-agent-teal rounded-full"
                  style={{ width: `${mem.importance * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-500">{(mem.importance * 100).toFixed(0)}%</span>
            </div>
          </motion.div>
        ))}

        {!loading && memories.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Brain className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No memories found</p>
            <p className="text-sm mt-1">Start using the agent to build memory</p>
          </div>
        )}
      </div>
    </div>
  )
}
