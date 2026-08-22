# ⚡ DEPLOY IN 15 MINUTES - STEP BY STEP

## PREREQUISITES
- [ ] OpenRouter API key: Get from https://openrouter.ai/keys
- [ ] Render account: Sign up at https://render.com with GitHub
- [ ] Vercel account: Sign up at https://vercel.com with GitHub

---

## STEP 1: LOCAL TEST (Do This First!)

**Terminal 1:**
```bash
cd server
npm install
# Create .env with: OPENROUTER_API_KEY=sk_live_xxx
npm run dev
```

**Terminal 2:**
```bash
cd client
npm install
npm run dev
```

**Browser:**
- Go to http://localhost:5173
- Type a question
- Press Enter
- ✅ Should get response in 2-5 seconds

**If error:** Stop. Check `QUICK_START.md` first.

---

## STEP 2: PUSH TO GITHUB

```bash
git add .
git commit -m "Ready for production"
git push
```

---

## STEP 3: DEPLOY BACKEND TO RENDER (5 MINUTES)

### 3.1 Create Service
1. Go to https://render.com
2. Click "New Web Service"
3. Select your repository
4. Click "Connect"

### 3.2 Configure
Fill in these fields:

| Field | Value |
|-------|-------|
| Name | `nepal-legal-ai-api` |
| Environment | `Node` |
| Region | `Oregon (US West)` |
| Build Command | `cd server && npm install` |
| Start Command | `cd server && npm start` |
| Instance Type | `Free` |

### 3.3 Add Environment Variable
1. Click "Advanced"
2. Click "Add Environment Variable"
3. Key: `OPENROUTER_API_KEY`
4. Value: `sk_live_your_actual_key_here`
5. Click "Add"

### 3.4 Deploy
1. Click "Create Web Service"
2. Wait 2-3 minutes for logs to show:
   ```
   Nepal Legal Assistant server listening on port 5000
   ```

### 3.5 Get URL
Look for URL like: `https://nepal-legal-ai-api.onrender.com`

**Copy this URL - you'll need it!**

---

## STEP 4: DEPLOY FRONTEND TO VERCEL (3 MINUTES)

### 4.1 Import Project
1. Go to https://vercel.com
2. Click "Add New" → "Project"
3. Click "Import Git Repository"
4. Search for `nepal-ai-legal-assistant`
5. Click "Import"

### 4.2 Configure
Set these values:

| Setting | Value |
|---------|-------|
| Framework | `Vite` |
| Root Directory | `./client` |
| Build Command | `npm run build` |

### 4.3 Add Environment Variable
1. Scroll down to "Environment Variables"
2. Key: `VITE_API_URL`
3. Value: `https://nepal-legal-ai-api.onrender.com` (from Step 3.5)
4. Click "Add"

### 4.4 Deploy
1. Click "Deploy"
2. Wait 1-2 minutes
3. You'll get URL like: `https://nepal-ai-legal-assistant.vercel.app`

**Copy this URL!**

---

## STEP 5: FIX CORS (1 MINUTE)

### 5.1 Update Code
1. Open `server/index.js` in editor
2. Find: `const allowedOrigins = [`
3. Add your Vercel URL:

```javascript
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://nepal-ai-legal-assistant.vercel.app'  // ← ADD THIS LINE
];
```

### 5.2 Push Changes
```bash
git add server/index.js
git commit -m "Update CORS for production"
git push
```

### 5.3 Render Auto-Redeploys
- Render will automatically redeploy
- Wait 1-2 minutes
- Check Render dashboard - should show green

---

## STEP 6: TEST DEPLOYMENT (2 MINUTES)

### Test 1: Backend Health
```
Visit: https://nepal-legal-ai-api.onrender.com/health
Should see: {"status":"OK"}
```

### Test 2: Frontend Works
```
Visit: https://nepal-ai-legal-assistant.vercel.app
Should load without errors
```

### Test 3: Can Chat
1. Click "Chat"
2. Type: "What is Nepal's constitution?"
3. Press Enter
4. Wait 5-10 seconds (first call is slower)
5. Should see AI response

### Test 4: Keyboard Works
1. Type: `Line 1`
2. Hold Shift + Press Enter
3. Type: `Line 2`
4. Press Enter (without Shift)
5. Should send multi-line message

---

## ✅ YOU'RE DONE!

Your app is now live:

**Backend:** https://nepal-legal-ai-api.onrender.com  
**Frontend:** https://nepal-ai-legal-assistant.vercel.app

---

## 🆘 QUICK FIXES

### Problem: Page doesn't load
- Wait 30 seconds (cold start)
- Refresh browser
- Check browser console (F12) for errors

### Problem: Messages don't send
- Check browser console for errors
- Verify VITE_API_URL is set in Vercel
- Check Render logs for errors

### Problem: Slow responses
- Normal on free tier
- First call: 10-30 seconds
- After that: 2-5 seconds

### Problem: Get error message
- Check server `.env` has API key
- Verify API key is valid on openrouter.ai
- Check API key has credits

---

## 📊 WHAT'S RUNNING WHERE

```
User Browser (Vercel)
        ↓
Frontend (React/Vite)
        ↓ API calls
Backend (Express/Node) on Render
        ↓ API calls
OpenRouter API
        ↓
GPT-3.5-Turbo (AI)
```

All communication is HTTPS (secure).

---

## 💰 COSTS

- **Vercel Frontend:** FREE
- **Render Backend:** FREE (with limits)
- **OpenRouter API:** FREE tier ($5 free credits)
- **Total Cost:** $0 (initially)

---

## 🎯 SUMMARY

| Task | Time | ✅ Done |
|------|------|--------|
| Local test | 5 min | [ ] |
| Push to GitHub | 1 min | [ ] |
| Deploy backend | 5 min | [ ] |
| Deploy frontend | 3 min | [ ] |
| Fix CORS | 1 min | [ ] |
| Test deployment | 2 min | [ ] |
| **Total** | **15 min** | |

---

## 🚀 YOU DID IT!

Your Nepal AI Legal Assistant is now live and ready to use!

Share your app:
- Frontend URL: https://nepal-ai-legal-assistant.vercel.app
- Show friends your working app
- Get feedback

---

## 📚 NEED MORE HELP?

- Local setup issues: See `QUICK_START.md`
- Detailed deployment: See `VERCEL_RENDER_DEPLOYMENT.md`
- What was fixed: See `DEPLOYMENT_SUMMARY.md`
- General info: See `README.md`

---

Made with ❤️ for Nepal

**Next Step:** Share your app! 🎉
