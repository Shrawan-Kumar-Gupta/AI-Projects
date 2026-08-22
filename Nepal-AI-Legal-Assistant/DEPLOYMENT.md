# Nepal AI Legal Assistant - Setup & Deployment Guide

## Prerequisites
- Node.js v18+ (or use v16)
- npm or yarn package manager
- OpenRouter API key (free tier available)
- Vercel account (for deployment)

## Local Development Setup

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..

# Install client dependencies
cd client
npm install
cd ..
```

### 2. Configure Environment Variables

#### Server Configuration (.env)
Create a `.env` file in the `server/` directory:

```env
OPENROUTER_API_KEY=your_api_key_from_openrouter
PORT=5000
NODE_ENV=development
```

Get your OpenRouter API key:
1. Visit https://openrouter.ai/keys
2. Sign up or log in
3. Create an API key
4. Paste it in the .env file

#### Client Configuration (optional)
The client is configured to connect to `http://localhost:5000` by default.

### 3. Run Local Development

**Terminal 1 - Start Server**
```bash
cd server
npm run dev
```
Server will start on http://localhost:5000

**Terminal 2 - Start Client**
```bash
cd client
npm run dev
```
Client will start on http://localhost:5173

### 4. Test the Application
1. Open http://localhost:5173 in your browser
2. Navigate to the Chat page
3. Type a question about Nepalese law
4. Press Enter or click Send
5. Wait for the AI response

## Features Implemented

✓ Send messages with Enter key or button click
✓ Real-time AI responses using OpenRouter GPT-3.5-Turbo
✓ Error handling and validation
✓ Loading states
✓ Responsive UI
✓ CORS properly configured

## Deployment to Vercel

### Step 1: Prepare Repository
```bash
# Make sure all changes are committed
git add .
git commit -m "Ready for deployment"
git push
```

### Step 2: Deploy Backend to Render (Free Alternative to Vercel)

1. Visit https://render.com
2. Sign up with GitHub
3. Click "New +" → "Web Service"
4. Select your Nepal Legal AI repository
5. Configure:
   - Name: `nepal-legal-ai-api`
   - Environment: `Node`
   - Build Command: `npm install`
   - Start Command: `cd server && npm install && npm start`
   - Add environment variable:
     - Key: `OPENROUTER_API_KEY`
     - Value: Your actual OpenRouter API key

6. Deploy (free tier provides ~0.5 GB RAM)
7. Copy the deployed URL (e.g., `https://nepal-legal-ai-api.onrender.com`)

### Step 3: Deploy Frontend to Vercel

1. Visit https://vercel.com
2. Sign in with GitHub
3. Click "New Project"
4. Select your repository
5. Configure:
   - Framework: `Vite`
   - Root Directory: `./client`
   - Build Command: `npm run build`
   - Output Directory: `./.venv/dist` (or `dist`)
6. Add environment variables:
   - Key: `VITE_API_URL`
   - Value: Your Render backend URL (e.g., `https://nepal-legal-ai-api.onrender.com`)
7. Deploy

### Step 4: Update CORS and URLs

After getting your backend URL from Render, update:
1. In `server/index.js` - add your Vercel domain to `allowedOrigins`
2. In client - update API endpoint if needed

Example backend URL after deployment: `https://nepal-legal-ai-api.onrender.com`

## Environment Variables for Production

### Server (.env on Render)
```env
OPENROUTER_API_KEY=your_api_key_here
PORT=5000
NODE_ENV=production
```

### Client (Vercel)
```env
VITE_API_URL=https://nepal-legal-ai-api.onrender.com
```

## Testing Deployment

1. Visit your Vercel frontend URL
2. Navigate to Chat page
3. Send a test message
4. Verify response comes from the backend

## Common Issues & Fixes

### Issue: CORS Error
**Solution:** Update `allowedOrigins` in `server/index.js` with your frontend URL

### Issue: 502 Bad Gateway
**Solution:** Check if backend is running and API key is valid

### Issue: Empty Response
**Solution:** Verify OPENROUTER_API_KEY is set and has valid credits

### Issue: Frontend not connecting to backend
**Solution:** Verify `VITE_API_URL` environment variable in Vercel matches your backend URL

## Troubleshooting

Check logs:
- Vercel Frontend: Dashboard → Logs
- Render Backend: Dashboard → Logs

Test API directly:
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"What is Nepal law?"}'
```

## Production Checklist

- [ ] OpenRouter API key set (not committed to repo)
- [ ] Backend deployed to Render
- [ ] Frontend deployed to Vercel
- [ ] CORS configured with production URLs
- [ ] Environment variables set in both services
- [ ] Tested end-to-end functionality
- [ ] Added error handling and logging
- [ ] Created .gitignore to protect secrets

## Next Steps

- Monitor API usage on OpenRouter dashboard
- Set up error tracking (Sentry, LogRocket)
- Add database for message history
- Implement user authentication
- Add rate limiting
- Create admin dashboard

## Support & Resources

- OpenRouter Docs: https://openrouter.ai/docs
- Vercel Docs: https://vercel.com/docs
- Render Docs: https://render.com/docs
- Express.js: https://expressjs.com
- React/Vite: https://vitejs.dev
