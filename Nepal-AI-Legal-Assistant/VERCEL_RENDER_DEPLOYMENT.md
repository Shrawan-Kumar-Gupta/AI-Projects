# COMPLETE DEPLOYMENT GUIDE - Vercel + Render

## ✅ Pre-Deployment Checklist

- [ ] All code is committed to Git
- [ ] You have a GitHub account
- [ ] You have an OpenRouter API key (get free at https://openrouter.ai/keys)
- [ ] You have a Vercel account (sign up at https://vercel.com)
- [ ] You have a Render account (sign up at https://render.com)

---

## PART 1: LOCAL TESTING (Before Deployment)

### Step 1: Install Dependencies

```bash
npm install

cd server
npm install
cd ..

cd client
npm install
cd ..
```

### Step 2: Create `.env` File in Server

Create `server/.env`:
```env
OPENROUTER_API_KEY=sk_live_xxxxxxxxxxxxx
PORT=5000
NODE_ENV=development
```

**Get your API key:**
1. Go to https://openrouter.ai
2. Sign up (free account)
3. Go to Keys section
4. Create new API key
5. Paste in `.env` file

### Step 3: Start Local Servers

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```
You should see: `Nepal Legal Assistant server listening on port 5000`

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```
You should see: `VITE v... ready in ... ms`

### Step 4: Test Functionality

1. Open http://localhost:5173
2. Click "Chat" in navigation
3. Type: "What is Nepal's constitution?" and press Enter
4. Wait 2-5 seconds for response
5. Should see AI response below

**If errors:**
- Check `.env` has correct API key
- Check both servers are running
- Open browser console (F12) for errors

---

## PART 2: PREPARE FOR DEPLOYMENT

### Step 1: Create `.env.production` for Frontend

Create `client/.env.production` (DO NOT commit):
```env
VITE_API_URL=https://nepal-legal-ai.onrender.com
```
(We'll update this URL after Render deployment)

### Step 2: Make Sure `.gitignore` Exists

Check `.gitignore` contains:
```
.env
.env.local
.env.production
node_modules/
dist/
.DS_Store
```

### Step 3: Commit All Changes

```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

---

## PART 3: DEPLOY BACKEND TO RENDER (FREE)

### Step 1: Create Render Account & Connect GitHub

1. Go to https://render.com
2. Click "Sign Up"
3. Click "Continue with GitHub"
4. Authorize Render to access your repos

### Step 2: Create New Web Service

1. After login, click **"New +"** button
2. Click **"Web Service"**
3. Select your `nepal-ai-legal-assistant` repository
4. Click **"Connect"**

### Step 3: Configure Deployment

Fill in the form:

| Field | Value |
|-------|-------|
| Name | `nepal-legal-ai-api` |
| Environment | `Node` |
| Region | `Oregon (US West)` |
| Branch | `main` |
| Build Command | `cd server && npm install` |
| Start Command | `cd server && npm start` |
| Instance Type | `Free` |

### Step 4: Add Environment Variables

Click **"Advanced"** > **"Add Environment Variable"**

Add these variables:
- **Key:** `OPENROUTER_API_KEY`
- **Value:** Your actual API key from openrouter.ai

Click **"Add"**

### Step 5: Deploy

Click **"Create Web Service"**

Wait 2-3 minutes. You'll see logs scrolling. When done, you should see:
```
Nepal Legal Assistant server listening on port 5000
```

### Step 6: Get Your Backend URL

1. At the top, you'll see a URL like: `https://nepal-legal-ai-api.onrender.com`
2. Copy this URL (you'll need it for frontend)
3. Test it: Open in browser and add `/health`
   - Should see: `{"status":"OK"}`

**If backend doesn't start:**
- Check Environment Variables are set correctly
- Check logs for errors
- Verify API key is valid on openrouter.ai dashboard

---

## PART 4: DEPLOY FRONTEND TO VERCEL

### Step 1: Create Vercel Account

1. Go to https://vercel.com
2. Click "Sign Up"
3. Click "Continue with GitHub"
4. Authorize and create account

### Step 2: Import Project

1. After login, click **"Add New"**
2. Click **"Project"**
3. Click **"Import Git Repository"**
4. Search for `nepal-ai-legal-assistant`
5. Click **"Import"**

### Step 3: Configure Project

Set these values:

| Field | Value |
|-------|-------|
| Framework | `Vite` |
| Root Directory | `./client` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

### Step 4: Add Environment Variables

Click **"Environment Variables"**

Add this variable:
- **Key:** `VITE_API_URL`
- **Value:** Your Render URL from Part 3 (e.g., `https://nepal-legal-ai-api.onrender.com`)

Click **"Add"**

### Step 5: Deploy

Click **"Deploy"**

Wait 1-2 minutes. You'll see build progress. When done, you'll get a URL like:
```
https://nepal-ai-legal-assistant.vercel.app
```

---

## PART 5: TEST EVERYTHING

### Test 1: Test Backend Health

1. Go to: `https://nepal-legal-ai-api.onrender.com/health`
2. Should see: `{"status":"OK"}`

### Test 2: Test Frontend

1. Go to: `https://nepal-ai-legal-assistant.vercel.app`
2. Should see Nepal Legal Assistant app
3. Click "Chat"

### Test 3: Send a Message

1. Type: "What are the main rights in Nepal's constitution?"
2. Press Enter
3. Wait for response (5-10 seconds on first call due to Render cold start)
4. Should see AI response

### Test 4: Test Shift+Enter

1. In text area, type: `Line 1`
2. Hold Shift and press Enter
3. Type: `Line 2`
4. Press Enter (without Shift)
5. Should send multi-line message

**If tests fail, see Troubleshooting section below**

---

## PART 6: UPDATE CORS (IF NEEDED)

If you get CORS errors:

1. Go to your GitHub repository
2. Edit `server/index.js`
3. Find `allowedOrigins` array
4. Add your Vercel URL:
```javascript
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://your-vercel-domain.vercel.app'
];
```

5. Commit and push:
```bash
git add server/index.js
git commit -m "Update CORS for production"
git push
```

6. Render will auto-redeploy

---

## TROUBLESHOOTING

### Issue: "Failed to connect to server"

**Cause:** Backend URL is incorrect or backend is down

**Fix:**
1. Check Render dashboard - is web service running?
2. Test: `https://your-backend-url.onrender.com/health`
3. Verify `VITE_API_URL` in Vercel matches your Render URL

### Issue: CORS Error in Browser Console

**Cause:** Frontend URL not in backend's `allowedOrigins`

**Fix:**
1. Edit `server/index.js`
2. Add your Vercel URL to `allowedOrigins`
3. Push changes
4. Render will auto-redeploy (2-3 minutes)

### Issue: "API key not configured"

**Cause:** `OPENROUTER_API_KEY` environment variable not set in Render

**Fix:**
1. Go to Render dashboard
2. Click your service
3. Go to "Environment"
4. Add `OPENROUTER_API_KEY` with your key
5. Service will restart automatically

### Issue: Empty Response or "No response from AI"

**Cause:** 
- Invalid OpenRouter API key
- API key has no credits
- Network issue

**Fix:**
1. Check at https://openrouter.ai/keys that key is valid
2. Check usage/credits on OpenRouter dashboard
3. Try a simpler question: "Hello"
4. Wait 30 seconds between retries

### Issue: Slow Response (10+ seconds)

**Normal!** First request on Render free tier is slow due to cold start. After that, responses are 2-5 seconds.

### Issue: "Deploy failed" on Vercel or Render

**Fix:**
1. Check error logs in dashboard
2. Make sure `.env` files are not committed
3. Check `.gitignore` is correct
4. Try redeploying manually

---

## USEFUL COMMANDS

### Test Backend API Directly (from terminal)

```bash
curl -X GET https://your-backend-url.onrender.com/health
```

### Check Server Logs

**Render:** Dashboard → Service → Logs
**Vercel:** Dashboard → Project → Deployments → Logs

### Update Environment Variables

**Render:** Service → Settings → Environment
**Vercel:** Project → Settings → Environment Variables

### Restart Services

**Render:** Service → Settings → Restart → Restart Service
**Vercel:** Re-deploy from GitHub or manual trigger

---

## PRODUCTION CHECKLIST

- [ ] Backend deployed on Render and running
- [ ] Frontend deployed on Vercel and accessible
- [ ] Backend health check working (`/health` endpoint)
- [ ] CORS configured with Vercel URL
- [ ] OpenRouter API key set in Render environment
- [ ] Can send messages and receive responses
- [ ] Enter key works
- [ ] Shift+Enter creates new line
- [ ] Error messages display properly
- [ ] Loading indicator appears while waiting
- [ ] Tested with multiple questions

---

## NEXT STEPS AFTER DEPLOYMENT

1. **Monitor Usage:**
   - Check OpenRouter dashboard for API usage
   - Set spending limits if needed

2. **Share Your App:**
   - Send Vercel URL to friends
   - Share on social media

3. **Improvements:**
   - Add chat history with database
   - Add user authentication
   - Improve UI/UX
   - Add rate limiting
   - Add analytics

4. **Maintenance:**
   - Monitor logs for errors
   - Keep dependencies updated
   - Rotate API keys periodically

---

## SUPPORT & RESOURCES

- **OpenRouter Docs:** https://openrouter.ai/docs
- **Vercel Docs:** https://vercel.com/docs
- **Render Docs:** https://render.com/docs
- **Express.js:** https://expressjs.com/
- **React:** https://react.dev
- **Vite:** https://vitejs.dev

---

## COMMON QUESTIONS

**Q: Does it cost money?**
A: No! Both Render and Vercel have free tiers. OpenRouter has free tier with limited credits.

**Q: How many users can it handle?**
A: Free tier can handle ~10-20 concurrent users. For more, upgrade plans.

**Q: Can I use different AI model?**
A: Yes, edit `server/routes/chat.js` and change `model: 'openai/gpt-3.5-turbo'` to another model.

**Q: How do I make money from this?**
A: Add API keys, charge for premium features, host as SaaS.

**Q: How do I add authentication?**
A: Implement JWT or OAuth. See Express.js docs for examples.

---

Made with ❤️ for Nepal's legal community

**Status: ✅ PRODUCTION READY**
