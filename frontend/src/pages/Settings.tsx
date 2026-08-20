import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { 
  Server, Bell, Moon, Sun, 
  RefreshCw, Power, Info, ChevronRight, LogOut
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'

interface ButtonItem {
  icon: React.ElementType
  label: string
  action: () => void
  color: string
  type: 'button'
}

interface ToggleItem {
  icon: React.ElementType
  label: string
  toggle: boolean
  onToggle: () => void
  type: 'toggle'
}

interface NavItem {
  icon: React.ElementType
  label: string
  desc: string
  type: 'nav'
}

type SettingItem = ButtonItem | ToggleItem | NavItem

export default function Settings() {
  const [darkMode, setDarkMode] = useState(true)
  const [notifications, setNotifications] = useState(true)
  const [autoStart, setAutoStart] = useState(false)
  const logout = useAuthStore(s => s.logout)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleStartAgent = async () => {
    try {
      await fetch('http://localhost:8000/api/agent/start', { method: 'POST' })
      alert('Agent started!')
    } catch (e) {
      alert('Could not start agent.')
    }
  }

  const handleStopAgent = async () => {
    try {
      await fetch('http://localhost:8000/api/agent/stop', { method: 'POST' })
      alert('Agent stopped!')
    } catch (e) {
      alert('Could not stop agent.')
    }
  }

  const settingsGroups: { title: string; items: SettingItem[] }[] = [
    {
      title: 'Agent Control',
      items: [
        { icon: Power, label: 'Start Agent', action: handleStartAgent, color: 'text-green-400', type: 'button' },
        { icon: Power, label: 'Stop Agent', action: handleStopAgent, color: 'text-red-400', type: 'button' },
        { icon: RefreshCw, label: 'Restart Agent', action: () => { handleStopAgent(); setTimeout(handleStartAgent, 1000) }, color: 'text-agent-cyan', type: 'button' },
      ]
    },
    {
      title: 'Preferences',
      items: [
        { icon: darkMode ? Moon : Sun, label: 'Dark Mode', toggle: darkMode, onToggle: () => setDarkMode(!darkMode), type: 'toggle' },
        { icon: Bell, label: 'Notifications', toggle: notifications, onToggle: () => setNotifications(!notifications), type: 'toggle' },
        { icon: Server, label: 'Auto-Start on Launch', toggle: autoStart, onToggle: () => setAutoStart(!autoStart), type: 'toggle' },
      ]
    },
    {
      title: 'Account',
      items: [
        { icon: LogOut, label: 'Logout', action: handleLogout, color: 'text-red-400', type: 'button' },
      ]
    },
    {
      title: 'System',
      items: [
        { icon: Info, label: 'Memory Management', desc: 'Clear old memories', type: 'nav' },
        { icon: Info, label: 'Security', desc: 'API keys & encryption', type: 'nav' },
        { icon: Info, label: 'Network', desc: 'Connection settings', type: 'nav' },
        { icon: Info, label: 'About', desc: 'v2.1.0 — Ultimate Agent', type: 'nav' },
      ]
    }
  ]

  return (
    <div className="p-4 space-y-6">
      <div className="text-center py-4">
        <h1 className="text-2xl font-bold gradient-text">Settings</h1>
        <p className="text-sm text-gray-400 mt-1">Configure your agent</p>
      </div>

      {settingsGroups.map((group, gi) => (
        <motion.div
          key={group.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: gi * 0.1 }}
        >
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1">
            {group.title}
          </h3>
          <div className="glass-card rounded-xl overflow-hidden">
            {group.items.map((item, ii) => (
              <div
                key={item.label}
                className={`flex items-center gap-3 px-4 py-3 ${
                  ii !== group.items.length - 1 ? 'border-b border-white/5' : ''
                }`}
              >
                <item.icon className={`w-5 h-5 ${
                  item.type === 'button' ? (item as ButtonItem).color :
                  item.type === 'toggle' ? 'text-gray-400' :
                  'text-gray-400'
                }`} />
                <div className="flex-1">
                  <div className="text-sm font-medium">{item.label}</div>
                  {item.type === 'nav' && (
                    <div className="text-xs text-gray-500">{(item as NavItem).desc}</div>
                  )}
                </div>

                {item.type === 'toggle' && (
                  <button
                    onClick={(item as ToggleItem).onToggle}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      (item as ToggleItem).toggle ? 'bg-agent-teal' : 'bg-gray-700'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                      (item as ToggleItem).toggle ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                )}

                {item.type === 'button' && (
                  <button
                    onClick={(item as ButtonItem).action}
                    className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    Run
                  </button>
                )}

                {item.type === 'nav' && (
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                )}
              </div>
            ))}
          </div>
        </motion.div>
      ))}

      <div className="text-center text-xs text-gray-600 pt-4">
        <p>MonetizeAI v2.1.0 — Ultimate Edition</p>
        <p className="mt-1">Self-Learning • Self-Aware • Zero-Cost</p>
      </div>
    </div>
  )
}
