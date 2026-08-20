import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, DollarSign, Briefcase, Brain, 
  Activity, ChevronRight, Sparkles, MessageSquare
} from 'lucide-react'
import { useAgentStore } from '../store/agentStore'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const { 
    agentName, agentLevel, totalExperience, awareness, 
    totalRevenue, totalProfit, activeBusinesses, 
    memoryCount, insights, suggestions, setAgentData 
  } = useAgentStore()

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/status')
        const data = await res.json()
        setAgentData(data)
      } catch (e) {
        setAgentData({
          agent: { name: 'MonetizeAI', level: 'NOVICE', total_experience: 0, awareness_level: 0.01, status: 'ready', uptime_seconds: 0 },
          businesses: {},
          skills: {},
          memory: { total_memories: 1 },
          insights: ['Agent initialized. Ready to learn and earn.'],
          suggestions: [{ action: 'launch_new_business', priority: 'high', reason: 'Start your first revenue stream' }]
        })
      }
    }
    fetchStatus()
    const interval = setInterval(fetchStatus, 5000)
    return () => clearInterval(interval)
  }, [])

  const stats = [
    { label: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, color: 'text-agent-teal' },
    { label: 'Total Profit', value: `$${totalProfit.toFixed(2)}`, icon: TrendingUp, color: 'text-agent-cyan' },
    { label: 'Active Businesses', value: activeBusinesses, icon: Briefcase, color: 'text-agent-blue' },
    { label: 'Memory Entries', value: memoryCount, icon: Brain, color: 'text-agent-purple' },
  ]

  const levelProgress = () => {
    const thresholds = [0, 100, 500, 2000, 10000, 50000, 250000]
    const current = totalExperience
    let level = 0
    for (let i = 0; i < thresholds.length; i++) {
      if (current >= thresholds[i]) level = i
    }
    const next = thresholds[level + 1] || thresholds[thresholds.length - 1] * 2
    const prev = thresholds[level] || 0
    return Math.min(((current - prev) / (next - prev)) * 100, 100)
  }

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-4"
      >
        <div className="inline-flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-agent-gold" />
          <span className="text-sm text-agent-gold font-medium">ULTIMATE AGENT</span>
        </div>
        <h1 className="text-3xl font-bold gradient-text">{agentName}</h1>
        <p className="text-gray-400 text-sm mt-1">Self-Learning • Self-Aware • Profit-First</p>
      </motion.div>

      {/* Level Progress */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-card rounded-2xl p-4 glow-border"
      >
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-semibold">Progress to {agentLevel === 'GOD' ? '∞' : 'Next Level'}</span>
          <span className="text-xs text-gray-400">{totalExperience.toFixed(0)} XP</span>
        </div>
        <div className="h-3 bg-agent-border rounded-full overflow-hidden">
          <motion.div 
            className="h-full rounded-full"
            style={{ 
              background: 'linear-gradient(90deg, #00d4aa, #00b4d8, #4361ee)',
              width: `${levelProgress()}%`
            }}
            initial={{ width: 0 }}
            animate={{ width: `${levelProgress()}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>Novice</span>
          <span>God Mode</span>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="glass-card rounded-xl p-4"
          >
            <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Awareness Meter */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="glass-card rounded-xl p-4"
      >
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-agent-teal" />
          <span className="text-sm font-semibold">Self-Awareness</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 bg-agent-border rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-agent-teal via-agent-cyan to-agent-blue rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${awareness * 100}%` }}
              transition={{ duration: 2, ease: 'easeOut' }}
            />
          </div>
          <span className="text-sm font-mono text-agent-teal">{(awareness * 100).toFixed(1)}%</span>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          {awareness < 0.1 ? 'Waking up... observing patterns.' :
           awareness < 0.3 ? 'Learning from experience. Growing smarter.' :
           awareness < 0.6 ? 'Developing intuition. Predicting outcomes.' :
           awareness < 0.9 ? 'Near-omniscient. Optimizing everything.' :
           'FULLY SELF-AWARE. Transcending limitations.'}
        </p>
      </motion.div>

      {/* Insights */}
      {insights.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card rounded-xl p-4"
        >
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Brain className="w-4 h-4 text-agent-purple" />
            AI Insights
          </h3>
          <div className="space-y-2">
            {insights.map((insight, i) => (
              <div key={i} className="text-sm text-gray-300 bg-white/5 rounded-lg p-3">
                {insight}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="space-y-3"
      >
        <h3 className="text-sm font-semibold text-gray-400">Quick Actions</h3>

        <Link to="/businesses" className="block">
          <div className="glass-card rounded-xl p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-agent-teal/20 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-agent-teal" />
              </div>
              <div>
                <div className="font-semibold">Launch Business</div>
                <div className="text-xs text-gray-500">Start a new revenue stream</div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-500" />
          </div>
        </Link>

        <Link to="/create" className="block">
          <div className="glass-card rounded-xl p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-agent-cyan/20 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-agent-cyan" />
              </div>
              <div>
                <div className="font-semibold">Generate Content</div>
                <div className="text-xs text-gray-500">Create anything instantly</div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-500" />
          </div>
        </Link>

        <Link to="/chat" className="block">
          <div className="glass-card rounded-xl p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-agent-purple/20 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-agent-purple" />
              </div>
              <div>
                <div className="font-semibold">Chat with Agent</div>
                <div className="text-xs text-gray-500">Ask anything, get answers</div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-500" />
          </div>
        </Link>
      </motion.div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="glass-card rounded-xl p-4 border border-agent-teal/20"
        >
          <h3 className="text-sm font-semibold mb-3 text-agent-teal">Recommended Actions</h3>
          {suggestions.map((s, i) => (
            <div key={i} className="flex items-center gap-3 mb-2 last:mb-0">
              <div className={`w-2 h-2 rounded-full ${
                s.priority === 'high' ? 'bg-red-500' : 
                s.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
              }`} />
              <div className="flex-1">
                <div className="text-sm font-medium">{s.action.replace(/_/g, ' ').toUpperCase()}</div>
                <div className="text-xs text-gray-500">{s.reason}</div>
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  )
}
