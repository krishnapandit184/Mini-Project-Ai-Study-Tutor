require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { OpenAI } = require('openai');
const jwt = require('jsonwebtoken');

const User = require('./models/User');
const Chat = require('./models/Chat');
const authMiddleware = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Database connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai-study')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error(err));

// Auth Routes
app.post('/api/signup', async (req, res) => {
  try {
    const { name, username, password } = req.body;
    let user = await User.findOne({ username });
    if (user) {
      return res.status(400).json({ error: 'User already exists' });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    user = new User({ name, username, password: hashedPassword });
    await user.save();

    const payload = { id: user._id, username: user.username, name: user.name };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'super-secret-key', { expiresIn: '7d' });
    
    res.json({ token, user: { name: user.name, username: user.username, xp: user.xp } });
  } catch (error) {
    res.status(500).json({ error: 'Server error during signup' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const payload = { id: user._id, username: user.username, name: user.name };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'super-secret-key', { expiresIn: '7d' });

    res.json({ token, user: { name: user.name, username: user.username, xp: user.xp } });
  } catch (error) {
    res.status(500).json({ error: 'Server error during login' });
  }
});

// User Stats
app.get('/api/user/stats', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ xp: user.xp, studyStreak: user.studyStreak, lastActiveDate: user.lastActiveDate });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching stats' });
  }
});

// History Routes
app.get('/api/history', authMiddleware, async (req, res) => {
  try {
    const chats = await Chat.find({ userId: req.user.id }).select('-messages').sort({ updatedAt: -1 });
    res.json(chats);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching history' });
  }
});

app.get('/api/chat/:id', authMiddleware, async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, userId: req.user.id });
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching chat' });
  }
});

app.put('/api/chat/:id', authMiddleware, async (req, res) => {
  try {
    const chat = await Chat.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { title: req.body.title },
      { new: true }
    );
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: 'Server error updating chat' });
  }
});

app.delete('/api/chat/:id', authMiddleware, async (req, res) => {
  try {
    const chat = await Chat.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    res.json({ msg: 'Chat deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Server error deleting chat' });
  }
});

// AI Chat Route
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post('/ask', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const { question, imageBase64, chatId } = req.body;
    let userId = null;

    // Check if token in header
    const tokenHeader = req.header('Authorization');
    if (tokenHeader) {
      try {
        const token = tokenHeader.split(' ')[1] || tokenHeader;
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super-secret-key');
        userId = decoded.id;
      } catch (e) {
        console.warn('Invalid token for /ask', e.message);
      }
    }

    let chat = null;
    let historyLines = [];

    if (userId) {
      if (chatId) {
        chat = await Chat.findOne({ _id: chatId, userId });
        if (chat) {
          // No string conversion needed for OpenAI, we will map them directly later
        }
      } else {
        chat = new Chat({
          userId,
          title: question.substring(0, 30) || 'New Chat'
        });
      }
    }

    if (chat) {
      chat.messages.push({
        role: 'user',
        content: question || 'Attached a file',
        imageUrl: imageBase64
      });
      await chat.save();
    }

    let promptArr = [
      { role: 'system', content: 'You are a highly helpful and intelligent AI Study Assistant.' }
    ];

    if (chat && chat.messages) {
      const recentMsgs = chat.messages.slice(0, -1); // Exclude the one we just pushed
      recentMsgs.slice(-10).forEach(m => {
        promptArr.push({
          role: m.role === 'ai' ? 'assistant' : 'user',
          content: m.content
        });
      });
    }

    let userContent = [];
    userContent.push({ type: 'text', text: question || 'Please analyze this input.' });

    if (imageBase64 && imageBase64.startsWith('data:image/')) {
      userContent.push({
        type: 'image_url',
        // Note: OpenAI accepts base64 standard data URIs for images
        image_url: { url: imageBase64 }
      });
    } else if (imageBase64 && imageBase64.startsWith('data:application/pdf')) {
      // PDF processing might require text extraction, skipping for direct stream
      userContent.push({ type: 'text', text: '\n[User attached a PDF file]' });
    }

    promptArr.push({ role: 'user', content: userContent });

    const stream = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: promptArr,
      stream: true,
    });
    
    let fullResponse = '';
    
    if (chat && userId && !chatId) {
       res.write(`data: ${JSON.stringify({ chatId: chat._id })}\n\n`);
    }

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || "";
      if (text) {
        fullResponse += text;
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    if (chat) {
      chat.messages.push({
        role: 'ai',
        content: fullResponse
      });
      chat.updatedAt = new Date();
      await chat.save();
      
      // Give XP per message
      await User.findByIdAndUpdate(userId, { 
        $inc: { xp: 10 },
        lastActiveDate: new Date()
      });
    }

    res.write('data: [DONE]\\n\\n');
    res.end();
  } catch (error) {
    console.error(error);
    res.write(`data: ${JSON.stringify({ text: "\n\n**Error:** An issue occurred while communicating with the AI. Please try again." })}\n\n`);
    res.write('data: [DONE]\\n\\n');
    res.end();
  }
});

const PORT = process.env.PORT || 5005;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
