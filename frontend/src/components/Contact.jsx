import { useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Mail, Send } from 'lucide-react';

function Contact() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleContact = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate network request
    setTimeout(() => {
      setLoading(false);
      setSuccess('Your message has been safely sent to our team!');
    }, 1500);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      className="main-card glass-panel form-card"
    >
      <div className="form-header">
        <div className="icon-circle" style={{ background: 'linear-gradient(135deg, #f43f5e, #fb923c)' }}>
          <Mail size={28} color="#fff" />
        </div>
        <h2>Contact Us</h2>
        <p>Experiencing an issue or have a feature request?</p>
      </div>

      <form onSubmit={handleContact} className="standard-form">
        <div className="input-group">
          <label><Mail size={16}/> Email Address</label>
          <input 
            type="email" 
            placeholder="you@university.edu" 
            className="glass-input"
            required
            disabled={success !== ''}
          />
        </div>

        <div className="input-group">
          <label><Send size={16}/> Your Message</label>
          <textarea 
            placeholder="Type your feedback here..." 
            className="glass-input"
            style={{ minHeight: '120px', resize: 'vertical' }}
            required
            disabled={success !== ''}
          />
        </div>

        {success && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="success-message">{success}</motion.p>}

        {!success && (
          <button type="submit" className="ask-btn form-submit-btn" disabled={loading}>
            {loading ? 'Sending...' : 'Send Message'}
          </button>
        )}
      </form>
    </motion.div>
  );
}

export default Contact;
