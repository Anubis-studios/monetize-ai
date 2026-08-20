import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Briefcase, TrendingUp, Bot } from 'lucide-react'
import { useAgentStore } from '../store/agentStore'

const businessTypes = [
  { id: 'freelance', name: 'Freelance', icon: '💼', desc: 'Offer services and get paid' },
  { id: 'affiliate', name: 'Affiliate', icon: '🔗', desc: 'Promote products for commission' },
  { id: 'dropshipping', name: 'Dropshipping', icon: '📦', desc: 'Sell without inventory' },
  { id: 'content_creation', name: 'Content', icon: '🎬', desc: 'Create and monetize content' },
  { id: 'saas', name: 'SaaS', icon: '☁️', desc: 'Build software products' },
  { id: 'trading', name: 'Trading', icon: '📈', desc: 'Trade crypto/forex/stocks' },
  { id: 'consulting', name: 'Consulting', icon: '🎯', desc: 'Expert advice services' },
]

export default function Businesses() {
  const businesses = useAgentStore(s => s.businesses)
  const [showCreate, setShowCreate] = useState(false)
  const [selectedType, setSelectedType] = useState('')
  const [bizName, setBizName] = useState('')

  const handleCreate = async () => {
    if (!bizName || !selectedType) return
    try {
      await fetch('http://localhost:8000/api/business/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: bizName, business_type: selectedType }),
      })
      setShowCreate(false)
      setBizName('')
      setSelectedType('')
    } catch (e) {
      alert('Failed to create business. Make sure backend is running.')
    }
  }

  const handleTask = async (bizId: string, taskType: string) => {
    try {
      await fetch('http://localhost:8000/api/task/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ business_id: bizId, task_type: taskType }),
      })
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Businesses</h1>
        <button 
          onClick={() => setShowCreate(true)}
          className="agent-button flex items-center gap-2 text-sm"
        >
          <Plus size={16} />
          New
        </button>
      </div>

      {/* Business List */}
      <div className="space-y-3">
        {businesses.length === 0 && (
          <div className="glass-card rounded-xl p-8 text-center">
            <Briefcase className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No businesses yet</p>
            <p className="text-sm text-gray-600 mt-1">Create your first revenue stream</p>
          </div>
        )}

        <AnimatePresence>
          {businesses.map((biz, i) => (
            <motion.div
              key={biz.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-xl p-4 glow-border"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{biz.name}</h3>
                  <span className="text-xs text-agent-teal uppercase tracking-wider">{biz.type}</span>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  biz.status === 'active' ? 'bg-green-500/20 text-green-400' :
                  biz.status === 'paused' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-gray-500/20 text-gray-400'
                }`}>
                  {biz.status}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="bg-white/5 rounded-lg p-2 text-center">
                  <div className="text-xs text-gray-500">Revenue</div>
                  <div className="text-sm font-bold text-agent-teal">${biz.revenue.toFixed(2)}</div>
                </div>
                <div className="bg-white/5 rounded-lg p-2 text-center">
                  <div className="text-xs text-gray-500">Profit</div>
                  <div className="text-sm font-bold text-agent-cyan">${biz.profit.toFixed(2)}</div>
                </div>
                <div className="bg-white/5 rounded-lg p-2 text-center">
                  <div className="text-xs text-gray-500">Auto</div>
                  <div className="text-sm font-bold text-agent-blue">{(biz.automation * 100).toFixed(0)}%</div>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => handleTask(biz.id, 'content_creation')}
                  className="flex-1 agent-button-secondary text-xs py-2 flex items-center justify-center gap-1"
                >
                  <Bot size={14} />
                  Auto-Task
                </button>
                <button 
                  onClick={() => handleTask(biz.id, 'optimization')}
                  className="flex-1 agent-button-secondary text-xs py-2 flex items-center justify-center gap-1"
                >
                  <TrendingUp size={14} />
                  Optimize
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
            onClick={() => setShowCreate(false)}
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="bg-agent-card rounded-2xl w-full max-w-md p-6 border border-agent-border"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-xl font-bold mb-4">Create Business</h2>

              <input
                type="text"
                placeholder="Business name..."
                value={bizName}
                onChange={e => setBizName(e.target.value)}
                className="w-full bg-white/5 border border-agent-border rounded-xl px-4 py-3 text-white placeholder-gray-500 mb-4 focus:outline-none focus:border-agent-teal"
              />

              <div className="grid grid-cols-2 gap-2 mb-4">
                {businessTypes.map(type => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedType(type.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selectedType === type.id 
                        ? 'border-agent-teal bg-agent-teal/10' 
                        : 'border-agent-border hover:border-gray-600'
                    }`}
                  >
                    <div className="text-2xl mb-1">{type.icon}</div>
                    <div className="text-sm font-medium">{type.name}</div>
                    <div className="text-xs text-gray-500">{type.desc}</div>
                  </button>
                ))}
              </div>

              <button
                onClick={handleCreate}
                disabled={!bizName || !selectedType}
                className="w-full agent-button disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Launch Business
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
