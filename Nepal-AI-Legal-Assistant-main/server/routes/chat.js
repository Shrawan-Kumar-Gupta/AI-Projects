const express = require('express');
const axios = require('axios');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { message } = req.body;

    console.log('Received message:', message);

    if (!message || !message.trim()) {
      console.error('Empty message received');
      return res.status(400).json({
        error: 'Message cannot be empty'
      });
    }

    if (!process.env.OPENROUTER_API_KEY) {
      console.error('API key not configured');
      return res.status(500).json({
        error: 'API key not configured. Please contact administrator.'
      });
    }

    console.log('Making request to OpenRouter API...');

    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are Nepal AI Legal Assistant, an expert in Nepalese law. Provide clear, accurate, and concise answers based on Nepal\'s legal system, constitutional provisions, and common legal practices.'
          },
          {
            role: 'user',
            content: message
          }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    console.log('OpenRouter response received');

    const aiResponse = response.data.choices?.[0]?.message?.content;
    
    if (!aiResponse) {
      console.error('No content in OpenRouter response:', response.data);
      return res.status(500).json({
        error: 'No response from AI'
      });
    }

    console.log('Sending response to client');
    res.json({
      response: aiResponse
    });

  } catch (error) {
    console.error('Chat error details:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    
    if (error.response?.status === 401) {
      return res.status(401).json({
        error: 'Invalid API key. Please check your OpenRouter API key.'
      });
    }
    
    if (error.response?.status === 429) {
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment and try again.'
      });
    }

    if (error.code === 'ECONNABORTED') {
      return res.status(504).json({
        error: 'Request timeout. AI service took too long to respond.'
      });
    }

    const statusCode = error.response?.status || 500;
    const errorMessage = error.response?.data?.error?.message || error.message || 'Failed to get response from AI';
    
    res.status(statusCode).json({
      error: errorMessage
    });
  }
});

module.exports = router;