import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Zap, Wallet, Users, BookOpen, 
  ChevronDown, Star, Check, ArrowRight, Sparkles, Bot,
  Play, Brain, Briefcase
} from 'lucide-react'

// Energy Tunnel 3D Effect
function EnergyTunnel() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let time = 0

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const particles: { angle: number; radius: number; speed: number; y: number; size: number }[] = []
    const numRings = 40
    const particlesPerRing = 48

    for (let r = 0; r < numRings; r++) {
      for (let p = 0; p < particlesPerRing; p++) {
        particles.push({
          angle: (p / particlesPerRing) * Math.PI * 2 + (r * 0.1),
          radius: 50 + r * 8,
          speed: 0.002 + r * 0.0003,
          y: (r / numRings) * canvas.height * 0.8 - canvas.height * 0.3,
          size: 1.5 + Math.random() * 2
        })
      }
    }

    const animate = () => {
      time += 0.016
      ctx.fillStyle = 'rgba(10, 10, 15, 0.15)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const cx = canvas.width / 2
      const cy = canvas.height / 2

      particles.forEach((p, i) => {
        p.angle += p.speed
        const x = cx + Math.cos(p.angle + time * 0.5) * p.radius
        const y = cy + Math.sin(p.angle * 0.3 + time * 0.3) * 30 + p.y * 0.3

        const hue = 160 + Math.sin(time * 0.2 + i * 0.01) * 40
        const alpha = 0.3 + Math.sin(time + i * 0.05) * 0.2

        ctx.beginPath()
        ctx.arc(x, y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${hue}, 80%, 60%, ${alpha})`
        ctx.fill()

        ctx.beginPath()
        ctx.arc(x, y, p.size * 3, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${hue}, 80%, 60%, ${alpha * 0.1})`
        ctx.fill()
      })

      animationId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 w-full h-full"
      style={{ opacity: 0.6 }}
    />
  )
}

// Navigation
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ]

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-agent-dark/90 backdrop-blur-xl border-b border-white/5' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-agent-teal to-agent-cyan flex items-center justify-center">
              <Bot size={18} className="text-black" />
            </div>
            <span className="text-xl font-bold gradient-text">MonetizeAI</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(link => (
              <a key={link.label} href={link.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                {link.label}
              </a>
            ))}
            <Link to="/app" className="agent-button text-sm">
              Launch App
            </Link>
          </div>

          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-white">
            {mobileOpen ? <span className="text-2xl">×</span> : <span className="text-2xl">☰</span>}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-agent-dark/95 backdrop-blur-xl border-b border-white/5"
        >
          <div className="px-4 py-4 space-y-3">
            {navLinks.map(link => (
              <a key={link.label} href={link.href} onClick={() => setMobileOpen(false)} 
                className="block text-gray-400 hover:text-white py-2">
                {link.label}
              </a>
            ))}
            <Link to="/app" onClick={() => setMobileOpen(false)} className="block agent-button text-center mt-4">
              Launch App
            </Link>
          </div>
        </motion.div>
      )}
    </nav>
  )
}

// Hero Section
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <EnergyTunnel />

      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-agent-teal/10 border border-agent-teal/20 mb-6">
            <Sparkles size={14} className="text-agent-teal" />
            <span className="text-sm text-agent-teal font-medium">The Ultimate Self-Learning Agent</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight mb-6">
            Build. Learn.{' '}
            <span className="gradient-text">Earn.</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            A fully autonomous AI agent that learns from experience, manages multiple businesses, 
            generates any content — and earns real money with <span className="text-agent-teal font-semibold">zero cost</span>.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link to="/app" className="agent-button text-lg flex items-center justify-center gap-2">
              <Zap size={20} />
              Launch Agent
            </Link>
            <a href="#features" className="agent-button-secondary text-lg flex items-center justify-center gap-2">
              <Play size={20} />
              See How It Works
            </a>
          </div>

          <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
            <div className="flex -space-x-2">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 border-2 border-agent-dark" />
              ))}
            </div>
            <div className="flex items-center gap-1">
              {[1,2,3,4,5].map(i => (
                <Star key={i} size={14} className="text-agent-gold fill-agent-gold" />
              ))}
            </div>
            <span>Trusted by 10,000+ creators</span>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <ChevronDown size={24} className="text-gray-600 animate-bounce" />
        </motion.div>
      </div>
    </section>
  )
}

// Features Section
function Features() {
  const features = [
    { icon: Bot, title: 'Self-Learning', desc: 'Progresses from Novice to God Mode through experience', color: 'text-agent-teal' },
    { icon: Brain, title: 'Self-Aware', desc: 'Monitors performance, costs, and makes self-improving decisions', color: 'text-agent-cyan' },
    { icon: Briefcase, title: 'Multi-Business', desc: 'Create and manage unlimited revenue streams simultaneously', color: 'text-agent-blue' },
    { icon: Wallet, title: 'Zero-Cost Start', desc: 'Deploy on free tiers. Every dollar earned is pure profit.', color: 'text-green-400' },
    { icon: Users, title: 'Community', desc: 'Join 10,000+ agents learning and earning together', color: 'text-agent-purple' },
    { icon: BookOpen, title: 'Training', desc: 'Built-in skill tree with 10 core capabilities to master', color: 'text-pink-400' },
  ]

  return (
    <section id="features" className="py-24 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Everything You Need to <span className="gradient-text">Automate & Earn</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            One agent. Infinite possibilities. From content creation to business management — fully autonomous.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl p-6 hover:bg-white/5 transition-all group"
            >
              <feature.icon className={`w-10 h-10 ${feature.color} mb-4 group-hover:scale-110 transition-transform`} />
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-400">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// How It Works
function HowItWorks() {
  const steps = [
    { num: '01', title: 'Launch', desc: 'Deploy your agent in seconds. Zero setup cost.' },
    { num: '02', title: 'Learn', desc: 'Agent observes, experiments, and builds skills automatically.' },
    { num: '03', title: 'Earn', desc: 'Revenue streams activate. Profit grows while you sleep.' },
    { num: '04', title: 'Scale', desc: 'Add businesses, automate everything, reach God Mode.' },
  ]

  return (
    <section id="how-it-works" className="py-24 px-4 bg-gradient-to-b from-transparent to-black/20">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Path to <span className="gradient-text">Income</span>
          </h2>
          <p className="text-gray-400">From zero to automated revenue in 4 steps</p>
        </motion.div>

        <div className="space-y-8">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="flex items-center gap-6"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-agent-teal to-agent-cyan flex items-center justify-center flex-shrink-0">
                <span className="text-xl font-bold text-black">{step.num}</span>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-1">{step.title}</h3>
                <p className="text-gray-400">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// Pricing
function Pricing() {
  const plans = [
    {
      name: 'Starter',
      price: '$0',
      period: 'forever',
      desc: 'Perfect for getting started',
      features: ['1 Business', 'Basic Skills', 'Community Access', 'Email Support'],
      cta: 'Start Free',
      highlighted: false,
    },
    {
      name: 'Pro',
      price: '$29',
      period: '/month',
      desc: 'For serious earners',
      features: ['Unlimited Businesses', 'All Skills Unlocked', 'Priority Support', 'Advanced Analytics', 'API Access'],
      cta: 'Get Pro',
      highlighted: true,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      desc: 'For teams & agencies',
      features: ['Everything in Pro', 'Custom Integrations', 'Dedicated Agent', 'White Label', 'SLA'],
      cta: 'Contact Us',
      highlighted: false,
    },
  ]

  return (
    <section id="pricing" className="py-24 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Simple <span className="gradient-text">Pricing</span>
          </h2>
          <p className="text-gray-400">Start free. Scale when ready.</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`glass-card rounded-2xl p-6 ${
                plan.highlighted ? 'glow-border border-agent-teal/30 scale-105' : ''
              }`}
            >
              {plan.highlighted && (
                <div className="text-xs font-bold text-agent-teal uppercase tracking-wider mb-4">
                  Most Popular
                </div>
              )}
              <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-gray-500">{plan.period}</span>
              </div>
              <p className="text-sm text-gray-400 mb-6">{plan.desc}</p>

              <ul className="space-y-3 mb-8">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check size={16} className="text-agent-teal" />
                    {f}
                  </li>
                ))}
              </ul>

              <Link 
                to="/app" 
                className={`block text-center py-3 rounded-xl font-semibold transition-all ${
                  plan.highlighted 
                    ? 'agent-button' 
                    : 'agent-button-secondary'
                }`}
              >
                {plan.cta}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// FAQ
function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const faqs = [
    { q: 'How does the agent earn money?', a: 'The agent creates and manages businesses (freelance, affiliate, content, SaaS) and executes tasks that generate revenue. All operations run on free tiers, so every dollar is profit.' },
    { q: 'Is it really zero cost?', a: 'Yes. The backend deploys on Render/Railway free tier, frontend on Vercel/Netlify free tier. No paid services required to start earning.' },
    { q: 'How does self-learning work?', a: 'The agent tracks every action, outcome, and decision. It gains experience points, levels up skills, and automatically discovers better strategies over time.' },
    { q: 'Can I use it on my phone?', a: 'Absolutely. The agent dashboard is a PWA — install it like a native app on iOS or Android. Works offline and syncs when connected.' },
    { q: 'What can the agent generate?', a: 'Websites, mobile apps, articles, video scripts, ad copy, email sequences, business plans, code, artwork, music, and more. If it can be created digitally, the agent can generate it.' },
    { q: 'How do I get started?', a: 'Click "Launch Agent" above. The agent initializes with core skills, creates your first business, and starts learning immediately.' },
  ]

  return (
    <section id="faq" className="py-24 px-4">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="glass-card rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-4 text-left"
              >
                <span className="font-medium pr-4">{faq.q}</span>
                <span className={`text-2xl transition-transform ${openIndex === i ? 'rotate-45' : ''}`}>+</span>
              </button>
              {openIndex === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="px-4 pb-4 text-sm text-gray-400"
                >
                  {faq.a}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// CTA Section
function CTASection() {
  return (
    <section className="py-24 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="max-w-3xl mx-auto text-center"
      >
        <div className="glass-card rounded-3xl p-8 sm:p-12 glow-border">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Let Your Agent{' '}
            <span className="gradient-text">Work For You?</span>
          </h2>
          <p className="text-gray-400 mb-8 max-w-lg mx-auto">
            Join thousands of creators who automated their income. 
            Your agent is waiting.
          </p>
          <Link to="/app" className="agent-button text-lg inline-flex items-center gap-2">
            <Zap size={20} />
            Launch Agent Now
            <ArrowRight size={20} />
          </Link>
        </div>
      </motion.div>
    </section>
  )
}

// Footer
function Footer() {
  return (
    <footer className="border-t border-white/5 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-agent-teal to-agent-cyan flex items-center justify-center">
                <Bot size={18} className="text-black" />
              </div>
              <span className="text-xl font-bold gradient-text">MonetizeAI</span>
            </div>
            <p className="text-sm text-gray-500">
              The ultimate self-learning agent. Build, automate, earn.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link to="/app" className="hover:text-white transition-colors">Dashboard</Link></li>
              <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><span className="hover:text-white transition-colors cursor-pointer">About</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Blog</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Careers</span></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><span className="hover:text-white transition-colors cursor-pointer">Privacy</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Terms</span></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 text-center text-sm text-gray-600">
          © 2026 MonetizeAI. All rights reserved. Built for the future of work.
        </div>
      </div>
    </footer>
  )
}

// Main Landing Page
export default function LandingPage() {
  return (
    <div className="bg-agent-dark min-h-screen">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Pricing />
      <FAQ />
      <CTASection />
      <Footer />
    </div>
  )
}
