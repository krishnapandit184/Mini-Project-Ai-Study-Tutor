import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Send, Bot, Sparkles, Paperclip, X, FileText, PlusCircle, Clock, Menu, Trash2, Edit2, Check, Flame, Award, Timer } from 'lucide-react';

function ChatInterface() {
  const [sessionList, setSessionList] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  
  const [question, setQuestion] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);

  // Rename/Delete states
  const [editingChatId, setEditingChatId] = useState(null);
  const [editTitleValue, setEditTitleValue] = useState('');

  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const isAuthenticated = !!localStorage.getItem('authToken');
  const token = localStorage.getItem('authToken');

  const [questionsLeft, setQuestionsLeft] = useState(() => {
    if (isAuthenticated) return 'unlimited';
    const saved = localStorage.getItem('guestQuestionsLeft');
    return saved ? parseInt(saved, 10) : 5;
  });

  // timer effect
  useEffect(() => {
    let interval = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
      alert('Pomodoro session complete! Take a short break.');
      setTimeLeft(5 * 60); // 5 min break
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const toggleTimer = () => setTimerActive(!timerActive);

  // get history on load
  useEffect(() => {
    if (isAuthenticated) {
      fetchHistory();
      fetchStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const fetchStats = async () => {
    try {
      const res = await fetch('http://localhost:5005/api/user/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setXp(data.xp || 0);
        setStreak(data.studyStreak || 0);
      }
    } catch {
      console.error("Could not fetch stats");
    }
  };

  // scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const fetchHistory = async () => {
    try {
      const res = await fetch('http://localhost:5005/api/history', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setSessionList(data);
      }
    } catch {
      console.error("Could not fetch history");
    }
  };

  const loadChat = async (chatId) => {
    try {
      const res = await fetch(`http://localhost:5005/api/chat/${chatId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentChatId(data._id);
        const mappedMsgs = data.messages.map(msg => ({
           role: msg.role === 'ai' ? 'ai' : 'user',
           text: msg.content,
           imageUrl: msg.imageUrl
        }));
        setMessages(mappedMsgs);
        setSidebarOpen(false); // hide on mobile
      }
    } catch {
      console.error("Could not load chat");
    }
  };

  const createNewChat = () => {
    setCurrentChatId(null);
    setMessages([]);
    setQuestion('');
    setImageBase64('');
    setSidebarOpen(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageBase64(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageBase64('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const deleteChat = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this chat?')) return;
    try {
      const res = await fetch(`http://localhost:5005/api/chat/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setSessionList(prev => prev.filter(c => c._id !== id));
        if (currentChatId === id) createNewChat();
      }
    } catch {
      console.error("Failed to delete chat");
    }
  };

  const startEditing = (e, session) => {
    e.stopPropagation();
    setEditingChatId(session._id);
    setEditTitleValue(session.title);
  };

  const saveEdit = async (e, id) => {
    e.stopPropagation();
    if (!editTitleValue.trim()) return setEditingChatId(null);
    try {
      const res = await fetch(`http://localhost:5005/api/chat/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: editTitleValue.trim() })
      });
      if (res.ok) {
        setSessionList(prev => prev.map(c => c._id === id ? { ...c, title: editTitleValue.trim() } : c));
        setEditingChatId(null);
      }
    } catch {
      console.error("Failed to rename chat");
      setEditingChatId(null);
    }
  };

  const handleAsk = async () => {
    if (!question.trim() && !imageBase64) return;

    if (!isAuthenticated && questionsLeft <= 0) {
      navigate('/login');
      return;
    }

    const payloadText = question.trim();
    const payloadImage = imageBase64;
    
    // show user msg directly
    setMessages(prev => [...prev, { role: 'user', text: payloadText || 'Attached a file', imageUrl: payloadImage }]);
    setQuestion('');
    removeImage();
    setLoading(true);

    if (!isAuthenticated) {
      const newLimit = questionsLeft - 1;
      setQuestionsLeft(newLimit);
      localStorage.setItem('guestQuestionsLeft', newLimit.toString());
    }

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch('http://localhost:5005/ask', {
        method: 'POST',
        headers,
        body: JSON.stringify({ 
          question: payloadText, 
          imageBase64: payloadImage,
          chatId: currentChatId
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to connect to the server.');
      }

      // empty ai bubble for streaming
      setMessages(prev => [...prev, { role: 'ai', text: '' }]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let done = false;
      let buffer = '';

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;

        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop(); // Keep the last potentially incomplete line in buffer

          for (const line of lines) {
            if (line.startsWith('data: ')) {
               const dataStr = line.replace('data: ', '').trim();
               if (dataStr === '[DONE]') {
                 done = true;
                 break;
               }
               try {
                 const parsed = JSON.parse(dataStr);
                 if (parsed.chatId && !currentChatId) {
                   setCurrentChatId(parsed.chatId);
                   if (isAuthenticated) fetchHistory(); // update sidebar
                 }
                 if (parsed.text) {
                   setMessages(prev => {
                     const updated = [...prev];
                     const lastMsgIndex = updated.length - 1;
                     const lastMsg = updated[lastMsgIndex];
                     if (lastMsg && lastMsg.role === 'ai') {
                       // Properly clone object to avoid StrictMode double-mutation bug
                       updated[lastMsgIndex] = { ...lastMsg, text: lastMsg.text + parsed.text };
                     }
                     return updated;
                   });
                 }
               } catch {
                 // ignore parsing
               }
            }
          }
        }
      }
      setLoading(false);
      if (isAuthenticated) fetchStats();
    } catch (err) {
      setLoading(false);
      setMessages(prev => [...prev, { role: 'system_error', text: err.message }]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  };

  return (
    <div className="chat-layout">
      {/* left sidebar (logged in only) */}
      {isAuthenticated && (
        <div className={`chat-sidebar glass-panel ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <button className="new-chat-btn" onClick={createNewChat}>
              <PlusCircle size={20} />
              <span>New Chat</span>
            </button>
            <button className="close-sidebar lg-hidden" onClick={() => setSidebarOpen(false)}><X size={20}/></button>
          </div>
          <div className="sidebar-history">
            <h4 className="history-title">Recent Chats</h4>
            {sessionList.length === 0 ? (
              <p className="no-history">No history yet.</p>
            ) : (
              sessionList.map(session => (
                <div 
                  key={session._id} 
                  className={`history-item ${currentChatId === session._id ? 'active' : ''}`}
                  onClick={() => loadChat(session._id)}
                >
                  <Clock size={16} className="history-icon" />
                  {editingChatId === session._id ? (
                    <div className="edit-mode" onClick={e => e.stopPropagation()}>
                      <input 
                        autoFocus
                        value={editTitleValue}
                        onChange={e => setEditTitleValue(e.target.value)}
                        onKeyDown={e => { if(e.key === 'Enter') saveEdit(e, session._id) }}
                        className="rename-input"
                      />
                      <button onClick={(e) => saveEdit(e, session._id)} className="action-icon save"><Check size={14}/></button>
                      <button onClick={(e) => { e.stopPropagation(); setEditingChatId(null); }} className="action-icon discard"><X size={14}/></button>
                    </div>
                  ) : (
                    <>
                      <span className="history-name">{session.title}</span>
                      <div className="history-actions">
                        <button onClick={(e) => startEditing(e, session)} className="action-icon"><Edit2 size={14}/></button>
                        <button onClick={(e) => deleteChat(e, session._id)} className="action-icon delete"><Trash2 size={14}/></button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* chat box */}
      <div className="chat-main glass-panel">
        <div className="chat-main-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            {isAuthenticated && (
              <button className="menu-btn lg-hidden" onClick={() => setSidebarOpen(true)}>
                <Menu size={24} />
              </button>
            )}
            <div className="header-title">
              <Bot className="icon-bot-small" /> 
              <div>
                <h3 style={{ margin: 0 }}>AI Study Assistant</h3>
                {isAuthenticated && (
                  <div style={{ display: 'flex', gap: '15px', alignItems: 'center', fontSize: '0.8rem', marginTop: '4px' }}>
                    <span style={{ color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '4px' }} title="Study Streak"><Flame size={14}/> {streak} Day Streak</span>
                    <span style={{ color: '#8b5cf6', display: 'flex', alignItems: 'center', gap: '4px' }} title="XP Points"><Award size={14}/> {xp} XP</span>
                  </div>
                )}
                {!isAuthenticated && <span className="badge free">{questionsLeft} Free Left</span>}
              </div>
            </div>
          </div>
          
          {/* Pomodoro Timer */}
          <div className="header-timer lg-visible" style={{ marginRight: '10px' }}>
            <div className="timer-badge" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '5px 12px', borderRadius: '20px', fontSize: '0.9rem' }}>
              <Timer size={16} color={timerActive ? '#10b981' : '#aaa'} />
              <span style={{ fontFamily: 'monospace', fontWeight: 'bold', color: '#fff' }}>
                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
              </span>
              <button onClick={toggleTimer} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: 0, textShadow: '0 0 5px rgba(255,255,255,0.5)' }}>
                {timerActive ? '⏸' : '▶'}
              </button>
            </div>
          </div>
        </div>

        <div className="chat-messages-container">
          {messages.length === 0 ? (
            <div className="empty-state">
              <Sparkles size={48} className="empty-icon text-accent" />
              <h2>How can I help you study today?</h2>
              <p className="empty-subtext">Ask a question, upload a PDF, or drop an image of your assignment.</p>
              
              <div className="suggestion-grid">
                <div className="suggestion-chip" onClick={() => setQuestion("Can you explain Newton's Third Law with examples?")}>
                  Explain Newton's Third Law
                </div>
                <div className="suggestion-chip" onClick={() => setQuestion("I have a bug in my React code, can you review it?")}>
                  Help me debug code
                </div>
                <div className="suggestion-chip" onClick={() => setQuestion("Write a summary of the French Revolution for my history class.")}>
                  Summarize a history topic
                </div>
              </div>
            </div>
          ) : (
            <div className="messages-list">
              {messages.map((msg, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`message-wrapper ${msg.role}`}
                >
                  <div className={`message-bubble ${msg.role}`}>
                    {msg.role === 'ai' && <Bot size={18} className="bubble-icon-ai" />}
                    
                    <div className="message-content">
                      {msg.imageUrl && (
                        <div className="message-attachment-preview">
                          {msg.imageUrl.startsWith('data:application/pdf') ? (
                            <div className="pdf-preview-box"><FileText size={20}/> PDF Attached</div>
                          ) : (
                            <img src={msg.imageUrl} alt="User Upload" className="img-preview-box" />
                          )}
                        </div>
                      )}
                      
                      {msg.role === 'ai' ? (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.text}
                        </ReactMarkdown>
                      ) : (
                        <p>{msg.text}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
              {loading && messages[messages.length - 1]?.role !== 'ai' && (
                 <div className="message-wrapper ai">
                    <div className="message-bubble ai typing">
                       <span className="dot"></span><span className="dot"></span><span className="dot"></span>
                    </div>
                 </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Quick Tools Tray */}
        <div className="quick-tools-tray" style={{ padding: '0 20px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '10px' }}>
          <button 
             onClick={() => setQuestion("Based on exactly what we just discussed (or the attached file), generate a 3-question multiple-choice quiz. Do not give the answers initially.")}
             style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.85rem', cursor: 'pointer', outline: 'none' }}
          >
            Take a Quiz
          </button>
          <button 
             onClick={() => setQuestion("Read the uploaded file or our current chat and generate 5 detailed front-and-back study flashcards for me to memorize. Format nicely.")}
             style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6', border: '1px solid rgba(139, 92, 246, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.85rem', cursor: 'pointer', outline: 'none' }}
          >
             Generate Flashcards
          </button>
        </div>

        {/* bottom input */}
        <div className="chat-input-area">
          {imageBase64 && (
            <div className="attachment-tray">
              {imageBase64.startsWith('data:application/pdf') ? (
                 <><FileText size={18} /> <span>PDF Attached</span></>
              ) : (
                 <img src={imageBase64} alt="Attached Preview" className="tiny-preview" />
              )}
              <button onClick={removeImage} className="remove-btn"><X size={14} /></button>
            </div>
          )}
          <div className="input-box glass-input-wrap">
            <button 
              className="attach-btn" 
              onClick={() => fileInputRef.current.click()}
              title="Attach Image/PDF"
              disabled={loading}
            >
              <Paperclip size={20} />
            </button>
            <input 
              type="file" 
              accept="image/*, application/pdf" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              style={{ display: 'none' }} 
            />
            
            <textarea
              className="chat-textarea"
              placeholder="Ask a question..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              rows={Math.min(Math.max(question.split('\n').length, 1), 5)}
            />

            <button 
              className={`send-btn ${question.trim() || imageBase64 ? 'active' : ''}`}
              onClick={handleAsk}
              disabled={loading || (!question.trim() && !imageBase64)}
            >
              <Send size={18} />
            </button>
          </div>
          {!isAuthenticated && (
             <p className="limit-warning-footer">
               {questionsLeft === 0 ? "Limit reached. Please log in." : `${questionsLeft} free questions left.`}
             </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatInterface;
