# 🚗 Orbit Dashboard - START HERE

Welcome! This is a complete, production-ready Live Vehicle Service Operations Dashboard.

## ⚡ Quick Start (2 minutes)

### Option 1: Frontend Only (Demo Mode)
```bash
npm install
npm run dev
# Open http://localhost:3000
```
✅ Dashboard works immediately with demo data

### Option 2: Frontend + Backend (Full Stack)

**Terminal 1:**
```bash
npm install
npm run dev
```

**Terminal 2:**
```bash
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
pip install -r backend/requirements.txt
uvicorn backend.app.main:app --reload --port 8000
```

✅ Frontend at http://localhost:3000
✅ Backend at http://localhost:8000
✅ API Docs at http://localhost:8000/docs

### Optional: Add MongoDB
```bash
export MONGODB_URL=mongodb://localhost:27017
python backend/seed.py
# Restart backend for real data
```

## 📖 Documentation

- **README.md** - Full documentation (450+ lines)
- **IMPLEMENTATION_SUMMARY.md** - What was built
- **VERIFICATION_CHECKLIST.md** - What's been tested

## 🎯 What You'll See

1. **Overview Dashboard**: Real-time metrics cards
2. **Analytics Charts**: Bookings trends, status distribution, service breakdown
3. **Bookings Table**: Searchable, filterable, paginated booking list
4. **Mechanics Roster**: Grid of mechanic status cards
5. **Live Updates**: Real-time status changes via SSE

## 🚀 Key Features

✅ Full-stack implementation (Next.js + FastAPI + MongoDB)
✅ Real-time updates with Server-Sent Events
✅ Responsive design (mobile/tablet/desktop)
✅ Works immediately without database
✅ Production-ready with error handling
✅ OpenAPI documentation at /docs
✅ TypeScript throughout
✅ Seed data with 600+ bookings

## 📁 Main Files

```
app/page.tsx          - Dashboard component (665 lines)
app/globals.css       - Complete styling (800+ lines)
backend/app/main.py   - FastAPI endpoints (130 lines)
backend/seed.py       - Data seeding script
README.md             - Full documentation
```

## 🧪 Quick Test

```bash
# Terminal 1: Start backend
source .venv/bin/activate
uvicorn backend.app.main:app --reload

# Terminal 2: Test API
curl http://localhost:8000/api/health
curl http://localhost:8000/api/dashboard
curl http://localhost:8000/api/bookings

# Terminal 3: Test SSE
curl -N http://localhost:8000/api/events
```

## 💾 Database

### Without MongoDB (Demo Mode)
- Dashboard works with fallback data
- Perfect for local development
- No setup required

### With MongoDB (Production)
```bash
export MONGODB_URL=mongodb://localhost:27017
python backend/seed.py
```

## 🚢 Deployment

### Frontend → Vercel
```bash
git push
# Vercel auto-deploys from GitHub
```

### Backend → AWS EC2
```bash
# See README.md for detailed instructions
# Includes Docker, Gunicorn, systemd setup
```

## ❓ Common Questions

**Q: Does it work without MongoDB?**
A: Yes! Dashboard works with demo data immediately.

**Q: How do I add more bookings?**
A: Modify `backend/seed.py` and run it again.

**Q: Can I change the API port?**
A: Yes, use `--port 8001` with uvicorn

**Q: How do I deploy?**
A: See README.md for Vercel + AWS instructions

## 🆘 Troubleshooting

**Backend won't start:**
```bash
pip install -r backend/requirements.txt
# If pip fails, use: python3 -m pip install ...
```

**Frontend shows "API unavailable":**
- This is normal - it means backend isn't running
- Dashboard still works with demo data

**Port already in use:**
```bash
# Kill existing process
pkill -f "uvicorn\|next"
# Or use different port: --port 8001
```

## 📚 Next Steps

1. **Explore the Dashboard**
   - Try searching and filtering bookings
   - Navigate between Overview, Bookings, Mechanics
   - Watch real-time updates on the dashboard

2. **Review the API**
   - Open http://localhost:8000/docs
   - Try endpoints with Swagger UI
   - See request/response examples

3. **Understand the Code**
   - Read app/page.tsx for frontend logic
   - Review backend/app/main.py for API
   - Check globals.css for styling

4. **Deploy It**
   - Follow README.md deployment section
   - Deploy frontend to Vercel
   - Deploy backend to AWS

## ✨ What Makes This Special

- **Real-time**: SSE for live updates without WebSockets complexity
- **Resilient**: Works with or without MongoDB
- **Professional**: Error handling, validation, CORS, TypeScript
- **Scalable**: Stateless API, can scale horizontally
- **Developer-friendly**: Hot reload, API docs, clear structure

---

**You're all set! Start with:**
```bash
npm run dev           # Terminal 1
uvicorn backend...   # Terminal 2
```

**Questions? Check README.md or open http://localhost:8000/docs**
