// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Bot, GraduationCap, Zap } from 'lucide-react';

function About() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="main-card glass-panel text-page-card"
    >
      <div className="icon-circle" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', margin: '0 auto 20px auto' }}>
        <GraduationCap size={32} color="#fff" />
      </div>
      <h2>Our Mini Project</h2>
      
      <div className="text-page-content">
        <p>
          This application represents our academic mini-project designed to help students, developers, and learners worldwide. 
          Our core objective is to harness the power of artificial intelligence to provide simple, clear, and beginner-friendly 
          explanations for complex academic theories and coding problems.
        </p>
        <p>
          By combining a cutting-edge React frontend with a secure Node.js & MongoDB backend architecture, 
          we've built a fast, scalable, and beautifully designed AI Assistant that rivals professional consumer tools.
        </p>
      </div>

      <div className="feature-grid">
        <div className="feature-card">
          <Bot size={32} />
          <h3>AI Powered</h3>
          <p>Instant answers processed by Google Gemini.</p>
        </div>
        <div className="feature-card">
          <Zap size={32} />
          <h3>Lightning Fast</h3>
          <p>Real-time streaming Server-Sent Events architecture.</p>
        </div>
        <div className="feature-card">
          <GraduationCap size={32} />
          <h3>Student Focused</h3>
          <p>Custom prompts specifically engineered for learning.</p>
        </div>
      </div>
    </motion.div>
  );
}

export default About;
