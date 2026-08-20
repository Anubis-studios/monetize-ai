import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'
import { useAgentStore } from '../store/agentStore'

const levelColors: Record<string, string> = {
  NOVICE: 'from-gray-600 to-gray-500',
  APPRENTICE: 'from-blue-600 to-blue-400',
  ADEPT: 'from-green-600 to-green-400',
  EXPERT: 'from-yellow-600 to-yellow-400',
  MASTER: 'from-orange-600 to-orange-400',
  LEGEND: 'from-purple-600 to-purple-400',
  GOD: 'from-yellow-400 via-orange-400 to-red-400',
}

export default function Skills() {
  const skills = useAgentStore(s => s.skills)
  const agentLevel = useAgentStore(s => s.agentLevel)

  const skillEntries = Object.entries(skills)

  return (
    <div className="p-4 space-y-4">
      <div className="text-center py-4">
        <h1 className="text-2xl font-bold gradient-text">Skill Tree</h1>
        <p className="text-sm text-gray-400 mt-1">
          Current Level: <span className={`level-badge level-${agentLevel.toLowerCase()}`}>{agentLevel}</span>
        </p>
      </div>

      <div className="space-y-3">
        {skillEntries.map(([name, skill], i) => {
          const progress = (skill.experience / skill.max_experience) * 100
          const isGod = skill.level === 'GOD'

          return (
            <motion.div
              key={name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`glass-card rounded-xl p-4 ${isGod ? 'glow-border border-agent-gold/30' : ''}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${levelColors[skill.level] || 'from-gray-600 to-gray-500'} flex items-center justify-center`}>
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold capitalize">{name.replace(/_/g, ' ')}</h3>
                    <span className={`text-xs font-bold ${isGod ? 'text-agent-gold' : 'text-gray-400'}`}>
                      {skill.level}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono text-agent-teal">
                    {skill.experience.toFixed(0)}/{skill.max_experience.toFixed(0)}
                  </div>
                  <div className="text-xs text-gray-500">XP</div>
                </div>
              </div>

              <div className="h-2 bg-agent-border rounded-full overflow-hidden mb-3">
                <motion.div
                  className={`h-full rounded-full bg-gradient-to-r ${levelColors[skill.level] || 'from-gray-600 to-gray-500'}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, delay: i * 0.1 }}
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {skill.capabilities.map((cap, j) => (
                  <span 
                    key={j}
                    className="text-xs px-2 py-1 rounded-md bg-white/5 text-gray-400 border border-white/5"
                  >
                    {cap.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="glass-card rounded-xl p-4 mt-6">
        <h3 className="text-sm font-semibold mb-4">Evolution Path</h3>
        <div className="flex items-center justify-between">
          {['NOVICE', 'APPRENTICE', 'ADEPT', 'EXPERT', 'MASTER', 'LEGEND', 'GOD'].map((level, i) => (
            <div key={level} className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                agentLevel === level ? 'bg-agent-teal text-black' :
                ['NOVICE','APPRENTICE','ADEPT','EXPERT','MASTER','LEGEND','GOD'].indexOf(agentLevel) > i 
                  ? 'bg-white/20 text-white' 
                  : 'bg-white/5 text-gray-600'
              }`}>
                {['NOVICE','APPRENTICE','ADEPT','EXPERT','MASTER','LEGEND','GOD'].indexOf(agentLevel) > i ? 
                  '✓' : i + 1}
              </div>
              <span className="text-[10px] text-gray-500 mt-1 hidden sm:block">{level}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            {agentLevel === 'GOD' 
              ? 'You have achieved transcendence. All capabilities unlocked.' 
              : 'Keep executing tasks and generating content to level up.'}
          </p>
        </div>
      </div>
    </div>
  )
}
