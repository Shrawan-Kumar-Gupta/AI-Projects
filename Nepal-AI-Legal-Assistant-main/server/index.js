const express = require('express');
const cors = require('cors');
require('dotenv').config();
const chatRouter = require('./routes/chat.js');

const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000'
];

if (process.env.NODE_ENV === 'production') {
  allowedOrigins.push('https://chatbot-lac-alpha-57.vercel.app');
}

console.log('Server starting with allowed origins:', allowedOrigins);

app.use(cors({
  origin: (origin, callback) => {
    console.log('CORS check for origin:', origin);
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn('CORS rejected origin:', origin);
      callback(new Error('CORS not allowed'));
    }
  }
}));

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.post('/api/test', (req, res) => {
  res.json({ message: 'Backend is working!' });
});

app.use('/api/chat', chatRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Nepal Legal Assistant server listening on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('API Key configured:', !!process.env.OPENROUTER_API_KEY);
});
