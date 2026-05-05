import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { KeyRound, User, LogIn, ChevronLeft } from 'lucide-react';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5005/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Success
      localStorage.setItem('authToken', data.token);
      navigate('/');
      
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
      <button className="back-btn" onClick={() => navigate('/')}>
        <ChevronLeft size={20} /> Back to Guest Chat
      </button>

      <div className="form-header">
        <div className="icon-circle">
          <KeyRound size={28} color="#fff" />
        </div>
        <h2>Welcome Back</h2>
        <p>Login to ask unlimited questions right now.</p>
      </div>

      <form onSubmit={handleLogin} className="standard-form">
        <div className="input-group">
          <label><User size={16}/> Username</label>
          <input 
            type="text" 
            placeholder="johndoe123" 
            className="glass-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div className="input-group">
          <label><KeyRound size={16}/> Password</label>
          <input 
            type="password" 
            placeholder="••••••••" 
            className="glass-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="error-message">{error}</motion.p>}

        <button type="submit" className="ask-btn form-submit-btn" disabled={loading}>
          {loading ? 'Authenticating...' : <><LogIn size={18}/> Login Now</>}
        </button>
      </form>
      
      <div className="form-footer">
        Don't have an account? <Link to="/signup" className="text-link">Sign Up Here</Link>
      </div>
    </motion.div>
  );
}

export default Login;
