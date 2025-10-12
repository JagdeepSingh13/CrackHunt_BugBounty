# Vercel Deployment Guide for CrackHunt 3.0 🏴‍☠️

## Quick Deploy (Recommended Method)

### Option 1: Deploy via Vercel CLI (Fastest)

1. **Install Vercel CLI**
   ```powershell
   npm install -g vercel
   ```

2. **Navigate to frontend directory**
   ```powershell
   cd "c:\Users\harir\Downloads\ALL\projects\Crackhunt 3.0\pirate-fleet"
   ```

3. **Login to Vercel**
   ```powershell
   vercel login
   ```

4. **Deploy to production**
   ```powershell
   vercel --prod
   ```

5. **Follow the prompts:**
   - Set up and deploy? **Y**
   - Which scope? Select your account
   - Link to existing project? **N** (first time)
   - Project name? `crackhunt-pirate-fleet` (or your choice)
   - Directory? `./` (current directory)
   - Override settings? **N** (use defaults)

---

### Option 2: Deploy via Vercel Dashboard (UI Method)

1. **Push code to GitHub**
   ```powershell
   cd "c:\Users\harir\Downloads\ALL\projects\Crackhunt 3.0"
   git add .
   git commit -m "Prepare for Vercel deployment"
   git push origin Frontend
   ```

2. **Visit Vercel Dashboard**
   - Go to https://vercel.com/new
   - Click "Import Git Repository"
   - Select your `CrackHunt2025` repository

3. **Configure Project**
   - **Framework Preset:** Create React App
   - **Root Directory:** `pirate-fleet`
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

4. **Add Environment Variables**
   - Click "Environment Variables"
   - Add: `REACT_APP_API_URL` = `https://your-backend-url/api`
   - Add any other required variables

5. **Deploy**
   - Click "Deploy"
   - Wait 2-3 minutes for build to complete

---

## Pre-Deployment Checklist

### ✅ Required Files (Already Created)
- [x] `vercel.json` - Vercel configuration
- [x] `package.json` - Build scripts configured
- [x] `.gitignore` - Excludes node_modules, build files

### ⚙️ Configuration Updates Needed

#### 1. Update API URL for Production
Create `.env.production` file:

```env
REACT_APP_API_URL=https://your-backend-api.vercel.app/api
```

**Note:** Replace `your-backend-api.vercel.app` with your actual backend URL once deployed.

#### 2. Update AuthContext.jsx (If needed)
The AuthContext already uses environment variable:
```javascript
axios.defaults.baseURL = process.env.REACT_APP_API_URL || "http://localhost:8000/api";
```
This will automatically use production URL when deployed! ✅

#### 3. Update api.js (If needed)
Check if `src/services/api.js` uses environment variable:
```javascript
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api'
});
```

---

## Deployment Commands

### Deploy to Production
```powershell
# From pirate-fleet directory
cd "c:\Users\harir\Downloads\ALL\projects\Crackhunt 3.0\pirate-fleet"

# Deploy
vercel --prod
```

### Deploy to Preview (Staging)
```powershell
vercel
```

### Check Deployment Status
```powershell
vercel ls
```

### View Logs
```powershell
vercel logs [deployment-url]
```

---

## Backend Deployment (Separate)

Your backend (`CrackHunt2025` folder) needs separate deployment:

### Option 1: Deploy Backend to Vercel

1. **Create vercel.json in CrackHunt2025**
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "index.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "index.js"
       }
     ],
     "env": {
       "DATABASE_URL": "@database_url",
       "JWT_SECRET": "@jwt_secret",
       "JWT_REFRESH_SECRET": "@jwt_refresh_secret"
     }
   }
   ```

2. **Deploy backend**
   ```powershell
   cd "c:\Users\harir\Downloads\ALL\projects\Crackhunt 3.0\CrackHunt2025"
   vercel --prod
   ```

3. **Add Environment Variables** (in Vercel Dashboard)
   - `DATABASE_URL` - Your PostgreSQL connection string
   - `JWT_SECRET` - Your JWT secret key
   - `JWT_REFRESH_SECRET` - Your refresh token secret
   - `NODE_ENV` - `production`
   - `CSRF_SECRET` - Your CSRF secret

### Option 2: Deploy Backend to Other Platforms

- **Railway**: Great for Node.js + PostgreSQL
- **Render**: Free tier available
- **Heroku**: Reliable but paid
- **DigitalOcean App Platform**: Good for scaling

---

## Environment Variables Setup

### Frontend (.env.production)
```env
REACT_APP_API_URL=https://your-backend-url.vercel.app/api
```

### Backend (.env on Vercel)
```env
DATABASE_URL=postgresql://user:pass@host:5432/dbname
JWT_SECRET=your_super_secret_key_here
JWT_REFRESH_SECRET=your_refresh_secret_key_here
CSRF_SECRET=your_csrf_secret_key
NODE_ENV=production
FRONTEND_URL=https://your-frontend.vercel.app
```

---

## Post-Deployment Configuration

### 1. Update CORS Settings
In `CrackHunt2025/index.js`, update CORS:

```javascript
app.use(
  cors({
    origin: [
      'https://your-frontend.vercel.app',
      'http://localhost:3000' // Keep for local development
    ],
    credentials: true
  })
);
```

### 2. Update Database Connection
Ensure PostgreSQL (not SQLite) for production:

```env
DATABASE_URL="postgresql://user:password@host:5432/crackhunt_db"
```

### 3. Run Prisma Migrations
```powershell
cd CrackHunt2025
npx prisma migrate deploy
npx prisma generate
```

---

## Troubleshooting

### Issue: Build Fails on Vercel
**Solution:** Check build logs
```powershell
vercel logs [deployment-url]
```
Common causes:
- Missing dependencies in package.json
- Build errors in code
- Environment variables not set

### Issue: API Calls Return 404
**Solution:** 
- Verify `REACT_APP_API_URL` is set correctly
- Check backend is deployed and running
- Verify CORS settings allow frontend domain

### Issue: Authentication Not Working
**Solution:**
- Ensure cookies work across domains (use HTTPS for both)
- Update CORS credentials setting
- Check JWT secrets are set in backend

### Issue: Games Not Loading
**Solution:**
- Clear browser cache
- Check console for errors
- Verify all game routes are properly configured
- Ensure GameWrapper.jsx is correctly deployed

---

## Deployment Steps Summary

### 🚀 Complete Deployment Flow

1. **Prepare Frontend**
   ```powershell
   cd pirate-fleet
   npm install
   npm run build  # Test build locally
   ```

2. **Create .env.production**
   ```env
   REACT_APP_API_URL=https://backend-url/api
   ```

3. **Deploy Frontend**
   ```powershell
   vercel --prod
   ```
   Note the deployed URL (e.g., `https://crackhunt.vercel.app`)

4. **Deploy Backend**
   ```powershell
   cd ../CrackHunt2025
   vercel --prod
   ```
   Note the backend URL (e.g., `https://crackhunt-api.vercel.app`)

5. **Update Environment Variables**
   - Frontend: Update `REACT_APP_API_URL` with backend URL
   - Backend: Add `FRONTEND_URL` with frontend URL

6. **Redeploy Frontend** (with correct API URL)
   ```powershell
   cd ../pirate-fleet
   vercel --prod
   ```

7. **Test Deployment**
   - Visit frontend URL
   - Try login/register
   - Test game loading
   - Verify level progression

---

## Custom Domain Setup (Optional)

### Add Custom Domain to Vercel

1. **Go to Project Settings** on Vercel
2. **Navigate to Domains**
3. **Add Domain** (e.g., `crackhunt.com`)
4. **Update DNS Records** (Vercel provides instructions)
   - Type: `A` Record
   - Value: `76.76.21.21`
   - Or use `CNAME` to `cname.vercel-dns.com`

5. **Wait for DNS Propagation** (5-30 minutes)

6. **Enable HTTPS** (automatic on Vercel)

---

## Performance Optimization

### Build Optimization
Already configured in `package.json`:
```json
"scripts": {
  "build": "react-scripts build"
}
```
This creates optimized production build automatically! ✅

### Additional Optimizations
- ✅ Code splitting enabled (React Router)
- ✅ Static assets cached by Vercel CDN
- ✅ Gzip compression automatic
- ✅ Image optimization (if using Vercel Image)

---

## Monitoring & Analytics

### Vercel Analytics (Built-in)
- Automatically tracks page views
- Core Web Vitals monitoring
- Real-time visitor data

### Enable in Dashboard:
1. Go to Project Settings
2. Navigate to Analytics
3. Click "Enable Analytics"

---

## CI/CD Setup (Automatic Deployments)

### GitHub Integration
Once connected to GitHub:
- **Every push to `Frontend` branch** → Automatic preview deployment
- **Every push to `main` branch** → Automatic production deployment
- Pull requests get preview URLs automatically

### Disable Auto-Deploy (Optional)
In Vercel Dashboard:
- Project Settings → Git → Production Branch
- Disable "Automatic Deployments from Git"

---

## Security Considerations

### ✅ Already Implemented
- HTTPS automatic on Vercel
- Environment variables secure
- CORS configured
- CSRF protection in backend
- JWT authentication

### Additional Steps
1. **Add Security Headers** (Vercel does this automatically)
2. **Enable DDoS Protection** (Vercel Pro feature)
3. **Set up Rate Limiting** (in backend code)
4. **Regular Security Audits**
   ```powershell
   npm audit
   npm audit fix
   ```

---

## Cost Estimate

### Vercel Free Tier Includes:
- ✅ Unlimited personal projects
- ✅ 100GB bandwidth/month
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Preview deployments
- ✅ Analytics (limited)

### When to Upgrade:
- Need more bandwidth (>100GB/month)
- Team collaboration features
- Advanced analytics
- Custom domains (3+ domains)

**Estimate:** **FREE** for personal project with moderate traffic

---

## Useful Commands Reference

```powershell
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy to preview
vercel

# Deploy to production
vercel --prod

# List deployments
vercel ls

# View logs
vercel logs

# Remove deployment
vercel rm [deployment-url]

# Pull environment variables
vercel env pull

# Add environment variable
vercel env add

# Link to existing project
vercel link
```

---

## Support Resources

- **Vercel Documentation**: https://vercel.com/docs
- **Vercel Support**: https://vercel.com/support
- **Community Discord**: https://vercel.com/discord
- **GitHub Discussions**: https://github.com/vercel/vercel/discussions

---

## Deployment Checklist

### Pre-Deployment
- [ ] Code pushed to GitHub (Frontend branch)
- [ ] All dependencies in package.json
- [ ] Build tested locally (`npm run build`)
- [ ] Environment variables documented
- [ ] Backend deployed and accessible
- [ ] Database migrated to production

### Deployment
- [ ] Frontend deployed to Vercel
- [ ] Backend deployed (Vercel/Railway/Render)
- [ ] Environment variables set in Vercel
- [ ] CORS configured for production URLs
- [ ] API URL updated in frontend

### Post-Deployment
- [ ] Test login/register flow
- [ ] Verify all 16 games load correctly
- [ ] Check level progression works
- [ ] Test on mobile devices
- [ ] Monitor error logs
- [ ] Set up custom domain (optional)

---

## Quick Start Script

Save this as `deploy.ps1` in pirate-fleet folder:

```powershell
# CrackHunt 3.0 Deployment Script

Write-Host "🏴‍☠️ CrackHunt 3.0 Vercel Deployment" -ForegroundColor Cyan

# Check if vercel is installed
if (!(Get-Command vercel -ErrorAction SilentlyContinue)) {
    Write-Host "Installing Vercel CLI..." -ForegroundColor Yellow
    npm install -g vercel
}

# Navigate to frontend
Set-Location "c:\Users\harir\Downloads\ALL\projects\Crackhunt 3.0\pirate-fleet"

# Build locally first
Write-Host "`nBuilding project locally..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ Build successful!" -ForegroundColor Green
    Write-Host "`nDeploying to Vercel..." -ForegroundColor Yellow
    vercel --prod
} else {
    Write-Host "`n❌ Build failed! Fix errors before deploying." -ForegroundColor Red
}
```

Run with:
```powershell
.\deploy.ps1
```

---

## Next Steps After Deployment

1. ✅ **Share your URL!** 
   - Frontend: `https://your-app.vercel.app`
   - Test with friends/team

2. 📊 **Monitor Performance**
   - Check Vercel Analytics
   - Monitor error logs

3. 🎨 **Custom Domain** (Optional)
   - Add your own domain
   - Set up DNS

4. 🔒 **Security Review**
   - Test authentication flow
   - Verify CORS settings
   - Check rate limiting

5. 🚀 **Iterate & Improve**
   - Gather user feedback
   - Fix bugs
   - Add new features

---

**Ready to deploy? Let's get CrackHunt 3.0 online! 🏴‍☠️⚓**

*Last Updated: October 2025*
