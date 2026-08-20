import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { useAgentStore } from './store/agentStore'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Businesses from './pages/Businesses'
import Skills from './pages/Skills'
import Memory from './pages/Memory'
import Chat from './pages/Chat'
import Create from './pages/Create'
import Settings from './pages/Settings'

export default function AgentApp() {
  const connectWebSocket = useAgentStore(s => s.connectWebSocket)
  const disconnectWebSocket = useAgentStore(s => s.disconnectWebSocket)

  useEffect(() => {
    connectWebSocket()
    return () => disconnectWebSocket()
  }, [])

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/businesses" element={<Businesses />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/memory" element={<Memory />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/create" element={<Create />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Layout>
  )
}
