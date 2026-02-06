# 🚀 QUICK START GUIDE

Get the Job Matcher platform running in **5 minutes**!

## ⚡ Fastest Way to Start

### Step 1: Install Dependencies (2 minutes)

```bash
# Backend
cd backend
npm install

# Frontend (in new terminal)
cd frontend
npm install
```

### Step 2: Setup Environment (1 minute)

```bash
cd backend
cp .env.example .env
```

**Edit `backend/.env` with these MINIMUM settings:**

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jobmatcher
JWT_SECRET=change-this-to-random-string-xyz123
ANTHROPIC_API_KEY=sk-ant-your-key-here
FRONTEND_URL=http://localhost:3000
```

**Get Anthropic API Key:**
1. Go to https://console.anthropic.com/
2. Sign up / Login
3. Create API key
4. Copy to `.env`

### Step 3: Start MongoDB (30 seconds)

**Option A - Local MongoDB:**
```bash
mongod
```

**Option B - Cloud (MongoDB Atlas):**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

### Step 4: Run the App (30 seconds)

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

**Done! 🎉** Open http://localhost:3000

## 🎯 First Time User Flow

1. **Register** → Create account
2. **Dashboard** → See demo jobs (auto-generated)
3. **Profile** → Add skills & preferences
4. **Upload Resume** → AI parses automatically
5. **View Matches** → See AI-scored jobs

## 🔥 Quick Demo Mode

Want to see it working immediately without API keys?

```bash
# Backend will work with mock data
cd backend
npm start

# Frontend
cd frontend  
npm start
```

The app will use:
- Mock job data (60 demo jobs created automatically)
- Basic matching algorithm (no AI initially)
- In-memory features

You can add AI later by setting `ANTHROPIC_API_KEY`

## 📱 Key URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health**: http://localhost:5000/api/health
- **API Docs**: See README.md

## 🎨 Quick Customization

### Change Colors
Edit `frontend/tailwind.config.js`:
```js
colors: {
  primary: '#your-color'
}
```

### Add Demo Jobs
```bash
curl -X POST http://localhost:5000/api/admin/scrape-now
```

### Test Email Notifications
Add to `.env`:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your@gmail.com
EMAIL_PASS=your-app-password
```

## ⚠️ Common Issues

**MongoDB not connecting?**
```bash
# Check if running
mongod --version

# Start it
mongod

# Or use Atlas (cloud)
```

**Port already in use?**
```bash
# Change in backend/.env
PORT=5001
```

**API not working?**
- Check ANTHROPIC_API_KEY is set
- Verify MongoDB is running
- Check backend terminal for errors

**Frontend not loading?**
```bash
# Clear cache
rm -rf node_modules
npm install
npm start
```

## 🧪 Testing

```bash
# Register test user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123","firstName":"Test","lastName":"User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

## 🚀 Production Deployment

See full README.md for:
- Heroku deployment
- Vercel deployment  
- Environment variables
- Security best practices

## 💡 Pro Tips

1. **Free Tier**: Use MongoDB Atlas free tier (512MB)
2. **API Credits**: Anthropic gives free credits for new accounts
3. **Email**: Use Gmail with app-specific password
4. **Testing**: Create multiple user accounts to test matching
5. **Performance**: Mock data loads instantly for demos

## 📚 Next Steps

After getting it running:
1. Read README.md for full features
2. Customize match algorithm in `backend/models/Job.js`
3. Add real job sources in `backend/services/scraperService.js`
4. Deploy to production
5. Share with friends!

---

**Need Help?** Check the main README.md or create an issue.

**Ready to customize?** All code is yours to modify!

**Happy coding!** 🎯