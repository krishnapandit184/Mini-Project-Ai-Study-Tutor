import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { User, KeyRound, Type, AtSign } from 'lucide-react';

function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5005/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Signup failed');
      }

      setSuccess('Account created successfully! You can now log in.');
      setTimeout(() => navigate('/login'), 2500);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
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
        <div className="icon-circle" style={{ background: 'linear-gradient(135deg, #10b981, #3b82f6)' }}>
          <User size={28} color="#fff" />
        </div>
        <h2>Create Account</h2>
        <p>Join the AI Study Tutor platform.</p>
      </div>

      <form onSubmit={handleSignup} className="standard-form">
        
        <div className="input-group">
          <label><Type size={16}/> Full Name</label>
          <input 
            type="text" 
            name="name"
            placeholder="John Doe" 
            className="glass-input"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-group">
          <label><AtSign size={16}/> Username</label>
          <input 
            type="text" 
            name="username"
            placeholder="johndoe123" 
            className="glass-input"
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-group">
          <label><KeyRound size={16}/> Password</label>
          <input 
            type="password" 
            name="password"
            placeholder="••••••••" 
            className="glass-input"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>
        
        <div className="input-group">
          <label><KeyRound size={16}/> Confirm Password</label>
          <input 
            type="password" 
            name="confirmPassword"
            placeholder="••••••••" 
            className="glass-input"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />
        </div>

        {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="error-message">{error}</motion.p>}
        {success && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="success-message">{success}</motion.p>}

        <button type="submit" className="ask-btn form-submit-btn" disabled={loading}>
          {loading ? 'Creating Account...' : 'Sign Up'}
        </button>
      </form>
      
      <div className="form-footer">
        Already have an account? <Link to="/login" className="text-link">Log In</Link>
      </div>
    </motion.div>
  );
}

export default Signup;
