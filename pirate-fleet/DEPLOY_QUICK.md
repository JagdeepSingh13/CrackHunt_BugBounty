# 🚀 Quick Deploy Guide - CrackHunt 3.0 to Vercel

## Method 1: One-Click Deploy (Easiest) ⚡

### Step 1: Install Vercel CLI
```powershell
npm install -g vercel
```

### Step 2: Run Deployment Script
```powershell
cd "c:\Users\harir\Downloads\ALL\projects\Crackhunt 3.0\pirate-fleet"
.\deploy.ps1
```

**That's it!** The script handles everything automatically. ✅

---

## Method 2: Manual Deploy (5 Commands) 📝

```powershell
# 1. Navigate to project
cd "c:\Users\harir\Downloads\ALL\projects\Crackhunt 3.0\pirate-fleet"

# 2. Install Vercel CLI (if not installed)
npm install -g vercel

# 3. Login to Vercel
vercel login

# 4. Test build locally
npm run build

# 5. Deploy to production
vercel --prod
```

**Follow the prompts** and your site will be live in 2-3 minutes! 🎉

---

## Method 3: GitHub + Vercel UI (Best for Teams) 🔄

### Step 1: Push to GitHub
```powershell
cd "c:\Users\harir\Downloads\ALL\projects\Crackhunt 3.0"
git add .
git commit -m "Ready for Vercel deployment"
git push origin Frontend
```

### Step 2: Connect to Vercel
1. Go to https://vercel.com/new
2. Click "Import Git Repository"
3. Select `CrackHunt2025` repository
4. Set **Root Directory** to `pirate-fleet`
5. Click **Deploy**

**Automatic deployments** on every push! 🔄

---

## Important: Backend Setup 🔧

Your frontend needs a backend API. Deploy backend separately:

### Quick Backend Deploy
```powershell
cd "c:\Users\harir\Downloads\ALL\projects\Crackhunt 3.0\CrackHunt2025"
vercel --prod
```

### Then Update Frontend
After backend is deployed, add environment variable in Vercel dashboard:
- **Key:** `REACT_APP_API_URL`
- **Value:** `https://your-backend-url.vercel.app/api`

---

## Troubleshooting 🔍

### Build Fails?
```powershell
# Clear cache and rebuild
npm install
npm run build
```

### Can't Find Vercel Command?
```powershell
# Reinstall globally
npm install -g vercel --force
```

### API Not Working After Deploy?
1. Check `REACT_APP_API_URL` is set in Vercel dashboard
2. Verify backend is deployed and running
3. Check CORS settings in backend allow your frontend URL

---

## After Deployment ✅

### Your URLs
- **Frontend:** `https://your-app.vercel.app`
- **Backend:** `https://your-api.vercel.app`

### Test Your Site
1. Visit frontend URL
2. Try login/register
3. Play a game
4. Check level progression

### Update Environment Variables (If Needed)
```powershell
vercel env add REACT_APP_API_URL production
```

---

## Need Help? 📚

- Full Guide: See `VERCEL_DEPLOYMENT.md`
- Vercel Docs: https://vercel.com/docs
- Support: https://vercel.com/support

---

**Time to Deploy: 2-5 minutes** ⏱️  
**Cost: FREE** 💰  
**Difficulty: Easy** 😊

**Ready? Run the script and go live!** 🏴‍☠️🚀
