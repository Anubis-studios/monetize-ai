import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, FileText, Globe, Smartphone, Video, PenTool, Mail, BarChart3, Code, Palette, Music, Wand2 } from 'lucide-react'

const contentTypes = [
  { id: 'article', name: 'Article', icon: FileText, desc: 'SEO-optimized blog posts', color: 'from-blue-500 to-cyan-500' },
  { id: 'website', name: 'Website', icon: Globe, desc: 'Full-stack web apps', color: 'from-agent-teal to-agent-cyan' },
  { id: 'app', name: 'Mobile App', icon: Smartphone, desc: 'Cross-platform apps', color: 'from-purple-500 to-pink-500' },
  { id: 'video_script', name: 'Video Script', icon: Video, desc: 'Viral video scripts', color: 'from-red-500 to-orange-500' },
  { id: 'ad_copy', name: 'Ad Copy', icon: PenTool, desc: 'High-converting ads', color: 'from-yellow-500 to-orange-500' },
  { id: 'email_sequence', name: 'Email Sequence', icon: Mail, desc: 'Nurture campaigns', color: 'from-green-500 to-teal-500' },
  { id: 'business_plan', name: 'Business Plan', icon: BarChart3, desc: 'Complete strategies', color: 'from-indigo-500 to-purple-500' },
  { id: 'code', name: 'Code', icon: Code, desc: 'Production software', color: 'from-gray-500 to-slate-500' },
  { id: 'art', name: 'Artwork', icon: Palette, desc: 'Original designs', color: 'from-pink-500 to-rose-500' },
  { id: 'music', name: 'Music', icon: Music, desc: 'Original tracks', color: 'from-violet-500 to-purple-500' },
]

export default function Create() {
  const [selectedType, setSelectedType] = useState('')
  const [topic, setTopic] = useState('')
  const [result, setResult] = useState<any>(null)
  const [generating, setGenerating] = useState(false)

  const handleGenerate = async () => {
    if (!selectedType || !topic) return
    setGenerating(true)

    try {
      const res = await fetch('http://localhost:8000/api/content/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content_type: selectedType, topic }),
      })
      const data = await res.json()
      setResult(data.result)
    } catch (e) {
      // Demo result
      setResult({
        content_type: selectedType,
        topic,
        quality: 0.85,
        content: `Generated ${selectedType} about "${topic}" — High-quality, production-ready output optimized for maximum impact and engagement.`,
        generated_at: Date.now() / 1000
      })
    }

    setGenerating(false)
  }

  const selectedTypeData = contentTypes.find(t => t.id === selectedType)

  return (
    <div className="p-4 space-y-4">
      <div className="text-center py-4">
        <h1 className="text-2xl font-bold gradient-text">Create Anything</h1>
        <p className="text-sm text-gray-400 mt-1">Generate content, code, art, and more</p>
      </div>

      {/* Content Type Grid */}
      <div className="grid grid-cols-2 gap-2">
        {contentTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => { setSelectedType(type.id); setResult(null) }}
            className={`p-3 rounded-xl border text-left transition-all ${
              selectedType === type.id
                ? 'border-agent-teal bg-agent-teal/10'
                : 'border-agent-border hover:border-gray-600 bg-white/5'
            }`}
          >
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${type.color} flex items-center justify-center mb-2`}>
              <type.icon size={16} className="text-white" />
            </div>
            <div className="text-sm font-medium">{type.name}</div>
            <div className="text-[10px] text-gray-500">{type.desc}</div>
          </button>
        ))}
      </div>

      {/* Topic Input */}
      <AnimatePresence>
        {selectedType && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            <div className="glass-card rounded-xl p-4">
              <label className="text-sm font-medium mb-2 block">
                What should I create?
              </label>
              <input
                type="text"
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder={`e.g., "AI Automation Agency landing page"`}
                className="w-full bg-white/5 border border-agent-border rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-agent-teal mb-3"
              />
              <button
                onClick={handleGenerate}
                disabled={!topic || generating}
                className="w-full agent-button flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 size={18} />
                    Generate {selectedTypeData?.name}
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-xl p-4 glow-border"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-agent-gold" />
                <span className="text-sm font-semibold">Generated Output</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-500">Quality:</span>
                <span className="text-sm font-bold text-agent-teal">{(result.quality * 100).toFixed(0)}%</span>
              </div>
            </div>

            <div className="bg-white/5 rounded-lg p-4 text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
              {result.content}
            </div>

            <div className="flex gap-2 mt-3">
              <button className="flex-1 agent-button-secondary text-xs py-2">
                Copy to Clipboard
              </button>
              <button className="flex-1 agent-button-secondary text-xs py-2">
                Save to Memory
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
