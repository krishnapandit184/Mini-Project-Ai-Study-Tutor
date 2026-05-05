import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ChatInterface from './components/ChatInterface';
import Login from './components/Login';
import Signup from './components/Signup';
import About from './components/About';
import Contact from './components/Contact';
import PremiumPage from './components/PremiumPage';
import './App.css';
import './chat.css';

function App() {
  return (
    <div className="app-layout">
      {/* Navbar is persistent across all pages */}
      <Navbar />
      
      {/* Main Content Area */}
      <div className="page-container">
        <Routes>
          <Route path="/" element={<ChatInterface />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/premium" element={<PremiumPage />} />
        </Routes>
      </div>
      
      {/* Animated blob backgrounds rendering safely beneath everything */}
      <div className="blob-three"></div>
    </div>
  );
}

export default App;
