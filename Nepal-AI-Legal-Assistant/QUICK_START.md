# QUICK START & VERIFICATION GUIDE

## 🚀 FASTEST WAY TO GET RUNNING (5 MINUTES)

### Local Setup

```bash
# 1. Install all dependencies
npm install && cd server && npm install && cd .. && cd client && npm install && cd ..

# 2. Create server/.env
# On Windows (PowerShell):
$env_content = @"
OPENROUTER_API_KEY=sk_live_your_key_here
PORT=5000
NODE_ENV=development
"@
Set-Content -Path server\.env -Value $env_content

# 3. Get API Key (free)
# - Go to https://openrouter.ai/keys
# - Create API key
# - Replace sk_live_your_key_here with actual key

# 4. Terminal 1 - Start Backend
cd server
npm run dev

# 5. Terminal 2 - Start Frontend (new terminal)
cd client
npm run dev

# 6. Open browser
# Visit: http://localhost:5173

# 7. Test
# - Click "Chat"
# - Type: "What is Nepal law?"
# - Press Enter
# - Wait for response
```

---

## ✅ VERIFICATION CHECKLIST

### Frontend Functionality (Chat Page)

- [ ] **Enter Key Works**
  - Type message
  - Press Enter
  - Message should be sent
  - Loading indicator should show

- [ ] **Shift+Enter Works**
  - Type first line
  - Hold Shift + Press Enter
  - Type second line
  - Should be multi-line message

- [ ] **Button Works**
  - Type message
  - Click "Send" button
  - Should be sent

- [ ] **Error Handling**
  - Try sending empty message
  - Should show error: "Please enter a question"

- [ ] **Loading State**
  - Send message
  - Button should change to "Getting response..."
  - Textarea should be disabled

### Backend Functionality

- [ ] **Server Starts**
  - Run `npm run dev` in server folder
  - Should see: "Nepal Legal Assistant server listening on port 5000"

- [ ] **Health Endpoint**
  - In browser, go to: http://localhost:5000/health
  - Should see: `{"status":"OK"}`

- [ ] **API Key**
  - `.env` file exists in server folder
  - Contains: `OPENROUTER_API_KEY=...`

- [ ] **Messages Received**
  - Check terminal where server runs
  - Should see: "Received message: [your question]"

### Communication

- [ ] **API Response**
  - Frontend sends message to backend
  - Backend receives it (check console logs)
  - Backend sends to OpenRouter API
  - Response comes back
  - Frontend displays response

---

## 🔧 TROUBLESHOOTING MATRIX

| Problem | Check | Fix |
|---------|-------|-----|
| "Can't connect to server" | Backend running on port 5000? | `cd server && npm run dev` |
| Enter key not working | Check browser console for errors | Refresh page, clear cache |
| Empty message error stays | Proper error handling? | Check chat.jsx sendMessage function |
| No API response | API key valid? | Check openrouter.ai/keys, verify in .env |
| "API key not configured" | Server can read .env? | Restart server after saving .env |
| CORS error | Backend cors config? | Check allowedOrigins in server/index.js |
| Slow response | Expected on first call | Render cold start takes 10-30s first time |

---

## 📋 FILE VERIFICATION

### Backend Files ✅

**server/index.js**
- [ ] Imports chatRouter from './routes/chat.js'
- [ ] Has `/api/chat` route
- [ ] Has CORS configuration
- [ ] Has `/health` endpoint

**server/routes/chat.js**
- [ ] Gets message from req.body
- [ ] Validates message is not empty
- [ ] Checks OPENROUTER_API_KEY exists
- [ ] Sends to OpenRouter API
- [ ] Returns response with: `{ response: aiResponse }`

**server/.env** (NOT committed)
- [ ] Contains: `OPENROUTER_API_KEY=sk_live_...`
- [ ] Contains: `PORT=5000`

### Frontend Files ✅

**client/src/pages/chat.jsx**
- [ ] Has `sendMessage()` function
- [ ] Has `handleKeyDown()` for Enter key
- [ ] Shift+Enter returns early (allows newline)
- [ ] Has loading state
- [ ] Has error handling
- [ ] Textarea has `onKeyDown={handleKeyDown}`
- [ ] Button has `onClick={sendMessage}`

**client/src/App.jsx**
- [ ] Imports from correct paths (lowercase: home, chat)
- [ ] Has Routes for / and /chat

**client/package.json**
- [ ] Has dependencies: axios, react-router-dom

---

## 🚦 RUN THESE TESTS

### Test 1: Ping Backend

```bash
# In any terminal
curl http://localhost:5000/health
# Should respond with: {"status":"OK",...}
```

### Test 2: Test Frontend Loads

```bash
# Frontend should be running on:
# http://localhost:5173
# Should NOT show any errors
```

### Test 3: Send Message

```bash
# Open http://localhost:5173
# Go to Chat
# Send: "Test"
# Should get response within 5 seconds
```

---

## 🔐 SECURITY CHECKLIST

- [ ] API key in `.env` (NOT in code)
- [ ] `.gitignore` includes `.env`
- [ ] `.env` NOT committed to git
- [ ] CORS configured for specific domains
- [ ] No sensitive data logged to frontend

---

## 📦 DEPENDENCY CHECKLIST

### Server
```json
{
  "express": "^4.18.2",
  "cors": "^2.8.5",
  "dotenv": "^16.0.3",
  "axios": "^1.6.1"
}
```

### Client
```json
{
  "react": "^19.2.6",
  "react-dom": "^19.2.6",
  "react-router-dom": "^6.20.0",
  "axios": "^1.6.1"
}
```

---

## 🌐 DEPLOYMENT CHECKLIST (Before Vercel + Render)

- [ ] All code committed to GitHub
- [ ] No `.env` files committed
- [ ] `.gitignore` is correct
- [ ] Local testing passes all checks above
- [ ] API key is valid (has credits on OpenRouter)
- [ ] Render account created
- [ ] Vercel account created

---

## 📖 FULL DEPLOYMENT GUIDE

**See: [VERCEL_RENDER_DEPLOYMENT.md](./VERCEL_RENDER_DEPLOYMENT.md)**

Step-by-step instructions for deploying to:
- Render (Backend) - FREE
- Vercel (Frontend) - FREE

---

## 💬 TESTING PROMPTS

These questions should get responses:

1. "What is Nepal's constitution?"
2. "What are the fundamental rights in Nepal?"
3. "Explain the Nepal legal system"
4. "What is the judicial system in Nepal?"

---

## 🎯 YOU'RE READY WHEN:

✅ Local testing works perfectly
✅ Enter key sends messages
✅ Shift+Enter creates newlines
✅ Responses come from AI
✅ No errors in console
✅ All files verified
✅ API key configured

**Next Step:** Read [VERCEL_RENDER_DEPLOYMENT.md](./VERCEL_RENDER_DEPLOYMENT.md) to deploy!

---

**Last Updated:** 2026-06-18
**Status:** ✅ VERIFIED & WORKING
