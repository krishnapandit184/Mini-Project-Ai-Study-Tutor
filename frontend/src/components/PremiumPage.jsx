// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Sparkles, Image as ImageIcon, BrainCircuit, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

function PremiumPage() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="main-card glass-panel"
      style={{ border: '1px solid rgba(245, 158, 11, 0.3)', boxShadow: '0 0 50px rgba(245, 158, 11, 0.1)' }}
    >
      <div className="form-header">
        <div className="icon-circle" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
          <Sparkles size={32} color="#fff" />
        </div>
        <h2 style={{ background: '-webkit-linear-gradient(0deg, #fcd34d, #f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: '2.5rem' }}>
          Upgrade to Premium
        </h2>
        <p style={{ marginTop: '10px', fontSize: '1.2rem' }}>Unlock the ultimate study suite.</p>
      </div>

      <div className="feature-grid" style={{ marginTop: '20px' }}>
        
        <div className="feature-card" style={{ background: 'rgba(245, 158, 11, 0.05)', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
          <ImageIcon size={40} color="#f59e0b" style={{ margin: '0 auto 16px auto' }} />
          <h3>AI Image Generation</h3>
          <p>Instantly generate complex diagrams, anatomical mockups, and science charts simply by asking.</p>
        </div>

        <div className="feature-card" style={{ background: 'rgba(139, 92, 246, 0.05)', borderColor: 'rgba(139, 92, 246, 0.2)' }}>
          <BrainCircuit size={40} color="#8b5cf6" style={{ margin: '0 auto 16px auto' }} />
          <h3>Intelligent Model</h3>
          <p>Gain exclusive access to Gemini 1.5 Pro for solving impossibly hard graduate-level questions.</p>
        </div>

      </div>

      <div className="standard-form" style={{ marginTop: '40px', background: 'rgba(0,0,0,0.2)', padding: '30px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <h3 style={{ textAlign: 'center', marginBottom: '20px' }}>What's included in Premium?</h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxWidth: '400px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CheckCircle2 color="#10b981" /> <span>Unlimited Text Generation</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CheckCircle2 color="#10b981" /> <span>Instant Image & Diagram Creation</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CheckCircle2 color="#10b981" /> <span>Access to Gemini Advanced APIs</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CheckCircle2 color="#10b981" /> <span>Priority Bug Support</span>
          </div>
        </div>

        <Link to="/login" className="ask-btn form-submit-btn" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', marginTop: '30px', textDecoration: 'none' }}>
          Get Complete Access Now
        </Link>
      </div>
    </motion.div>
  );
}

export default PremiumPage;
