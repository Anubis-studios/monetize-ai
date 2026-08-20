import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Home, Briefcase, Zap, Brain, MessageSquare, 
  PlusCircle, Settings
} from 'lucide-react'
import { useAgentStore } from '../store/agentStore'

const navItems = [
  { path: '/', icon: Home, label: 'Dashboard' },
  { path: '/businesses', icon: Briefcase, label: 'Businesses' },
  { path: '/skills', icon: Zap, label: 'Skills' },
  { path: '/memory', icon: Brain, label: 'Memory' },
  { path: '/chat', icon: MessageSquare, label: 'Chat' },
  { path: '/create', icon: PlusCircle, label: 'Create' },
  { path: '/settings', icon: Settings, label: 'Settings' },
]

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const isConnected = useAgentStore(s => s.isConnected)
  const agentLevel = useAgentStore(s => s.agentLevel)
  const awareness = useAgentStore(s => s.awareness)

  return (
    <div className="min-h-screen bg-agent-dark flex flex-col">
      {/* Status Bar */}
      <div className="safe-top bg-agent-card/80 backdrop-blur-xl border-b border-agent-border px-4 py-2 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-agent-teal animate-pulse' : 'bg-red-500'}`} />
          <span className="text-xs text-gray-400 font-mono">
            {isConnected ? 'LIVE' : 'OFFLINE'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className={`level-badge level-${agentLevel.toLowerCase()}`}>
            {agentLevel}
          </span>
          <span className="text-xs text-gray-500">
            A:{(awareness * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="safe-bottom fixed bottom-0 left-0 right-0 bg-agent-card/90 backdrop-blur-xl border-t border-agent-border z-50">
        <div className="flex justify-around items-center py-2">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path
            return (
              <Link
                key={path}
                to={path}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-all ${
                  isActive 
                    ? 'text-agent-teal' 
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 1.5} />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
