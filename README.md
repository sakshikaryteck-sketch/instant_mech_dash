# 🚗 Orbit - Instant Mechanic Operations Dashboard

A modern, production-ready live vehicle service operations dashboard for an operations team. Monitor booking volume, revenue, service status, and field mechanics in real time from one unified workspace.

## 📋 Project Overview

**Orbit** is a full-stack web application designed for operations teams at service companies like Instant Mechanic. It provides real-time visibility into bookings, mechanics, customers, and revenue through an elegant, responsive dashboard.

### Key Features

- **Overview Dashboard**: Real-time metrics cards showing total bookings, today's bookings, completed/pending/cancelled bookings, total revenue, active mechanics, and new customers
- **Analytics Charts**: 
  - Bookings & revenue trend over the last 7 days (area chart)
  - Booking status distribution (pie chart)
  - Service category breakdown (bar chart)
- **Bookings Table**: Full-featured searchable, filterable, and sortable table with pagination
- **Mechanics Roster**: Visual cards showing mechanic status, jobs completed, and current booking
- **Live Updates**: Server-Sent Events (SSE) for real-time booking status changes
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Graceful Fallback**: Renders with demo data even when the API is unavailable

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** with App Router
- **React 19** for UI components
- **TypeScript** for type safety
- **Tailwind CSS** for styling (custom compiled in globals.css)
- **Recharts** for analytics charts
- **Lucide React** for icons

### Backend
- **Python 3.10+**
- **FastAPI** for REST API
- **Motor** (async MongoDB driver) for database access
- **Pydantic** for data validation
- **SSE Starlette** for Server-Sent Events
- **Faker** for seed data generation

### Database
- **MongoDB** (production)
- In-memory fallback data (development/demo)

### Infrastructure & Deployment
- **Frontend**: Vercel (optimized for Next.js)
- **Backend**: AWS EC2 or container service
- **Database**: MongoDB Atlas or self-hosted

## 📐 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Next.js Frontend                      │
│  (React Components, TypeScript, Recharts, Lucide)       │
└──────────────────────┬──────────────────────────────────┘
                       │
         REST API + Server-Sent Events (SSE)
                       │
┌──────────────────────▼──────────────────────────────────┐
│                  FastAPI Backend                        │
│   (Pydantic Models, CORS Middleware, OpenAPI Docs)     │
└──────────────────────┬──────────────────────────────────┘
                       │
         Motor (Async MongoDB Driver)
                       │
┌──────────────────────▼──────────────────────────────────┐
│                     MongoDB                             │
│  (Bookings, Customers, Mechanics Collections)          │
└──────────────────────────────────────────────────────────┘
```

### Data Flow

1. **Frontend** loads → Makes API calls to fetch metrics, bookings, and mechanics
2. **Backend** receives requests → Queries MongoDB (or uses in-memory fallback)
3. **Frontend** subscribes to SSE → Receives live booking updates every 15 seconds
4. **Real-time Updates**: When a booking status changes, SSE pushes the update to connected clients
5. **Graceful Fallback**: If MongoDB is unavailable, the API still works with seed data

### Key Design Decisions

- **Fallback Architecture**: The API has in-memory collections that are loaded at startup. If MongoDB is available, it loads real data. If not, demo data is always available. This ensures local development works seamlessly.
- **SSE over WebSockets**: Server-Sent Events are simpler to implement and sufficient for one-directional updates (server → client).
- **Async Python**: Using Motor allows the FastAPI service to handle many concurrent connections efficiently.
- **TypeScript Everything**: Full type safety from frontend to API contracts.
- **Stateless API**: All state is in MongoDB. The API server can be scaled horizontally.

## 🚀 Local Setup

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+
- MongoDB (optional - demo mode works without it)

### Frontend Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open browser
open http://localhost:3000
```

The dashboard is now running with demo data.

### Backend Setup

```bash
# Create virtual environment
python3 -m venv .venv

# Activate virtual environment
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r backend/requirements.txt

# Start API server
uvicorn backend.app.main:app --reload --port 8000
```

The API is now running at `http://localhost:8000`:
- **API Docs**: http://localhost:8000/docs (Swagger UI)
- **Alternative Docs**: http://localhost:8000/redoc (ReDoc)
- **Health Check**: http://localhost:8000/api/health

### MongoDB Setup (Optional)

To use real data instead of the demo fallback:

```bash
# Install MongoDB locally or use MongoDB Atlas
# Set environment variable
export MONGODB_URL=mongodb://localhost:27017
export MONGODB_DATABASE=instant_mechanic

# Run seed script to populate database
python backend/seed.py

# Restart the backend
uvicorn backend.app.main:app --reload --port 8000
```

Now the dashboard will fetch real data from MongoDB.

## 📦 Environment Variables

### Backend Environment Variables

Create a `.env` file in the project root:

```env
# MongoDB Configuration
MONGODB_URL=mongodb://localhost:27017  # Local MongoDB
# or for MongoDB Atlas: mongodb+srv://user:pass@cluster.mongodb.net
MONGODB_DATABASE=instant_mechanic

# API Configuration
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

### Frontend Environment Variables

Create a `.env.local` file in the project root:

```env
# Point to local backend (development)
NEXT_PUBLIC_API_URL=http://localhost:8000

# Or point to deployed backend (production)
# NEXT_PUBLIC_API_URL=https://api.instant-mechanic.com
```

## 💾 Seed Data

The backend automatically includes realistic demo data with:
- **500+ bookings** across 90 days with varied statuses, services, amounts
- **50+ customers** with realistic names and emails
- **20+ mechanics** with different availability statuses and job counts
- Multiple service categories: Oil Changes, Brake Inspections, Battery Replacements, etc.

To regenerate/update the seed data:

```bash
export MONGODB_URL=mongodb://localhost:27017
python backend/seed.py
```

This will:
1. Connect to MongoDB
2. Clear existing collections
3. Insert 600 new bookings, 60 customers, and 24 mechanics
4. Print confirmation message

## 🔗 API Documentation

### Base URL
- Local: `http://localhost:8000`
- Production: `https://api.instant-mechanic.com`

### Endpoints

#### Dashboard Overview
```
GET /api/dashboard
```
Returns aggregated metrics and chart data.

**Response:**
```json
{
  "metrics": {
    "total_bookings": 1284,
    "today_bookings": 86,
    "completed": 627,
    "pending": 42,
    "cancelled": 15,
    "total_revenue": 48290,
    "active_mechanics": 24,
    "new_customers": 12
  },
  "bookings_over_time": [
    {"day": "Mon", "bookings": 42, "revenue": 4200},
    ...
  ],
  "status_distribution": [
    {"status": "Completed", "count": 627},
    ...
  ],
  "service_breakdown": [
    {"service": "Oil & Filter Change", "count": 187},
    ...
  ]
}
```

#### List Bookings
```
GET /api/bookings?page=1&limit=20&search=&status=Completed&sort=date
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)
- `search`: Search in ID, customer, vehicle fields
- `status`: Filter by status (Pending, Assigned, In Progress, Completed, Cancelled)
- `category`: Filter by service category
- `sort`: Sort by "date" or "amount" (default: date)

**Response:**
```json
{
  "items": [
    {
      "id": "IM-4821",
      "customer": "Olivia Martin",
      "vehicle": "BMW 3 Series",
      "service": "Oil & Filter Change",
      "mechanic": "Maya Chen",
      "status": "Completed",
      "amount": 189,
      "date": "2024-06-24T10:30:00Z",
      "time": "10:30"
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 600,
  "pages": 30
}
```

#### Get Booking Detail
```
GET /api/bookings/{booking_id}
```

**Response:**
```json
{
  "id": "IM-4821",
  "customer": "Olivia Martin",
  "vehicle": "BMW 3 Series",
  "service": "Oil & Filter Change",
  "mechanic": "Maya Chen",
  "status": "Completed",
  "amount": 189,
  "date": "2024-06-24T10:30:00Z",
  "time": "10:30"
}
```

#### Update Booking Status
```
PATCH /api/bookings/{booking_id}/status
Content-Type: application/json

{
  "status": "Assigned"
}
```

**Valid Statuses:**
- Pending
- Assigned
- Mechanic On The Way
- Completed
- Cancelled

#### List Mechanics
```
GET /api/mechanics
```

**Response:**
```json
{
  "items": [
    {
      "id": "MEC-001",
      "name": "Maya Chen",
      "status": "Available",
      "jobs_completed": 148,
      "current_booking": "IM-4821"
    }
  ],
  "total": 24
}
```

#### List Customers
```
GET /api/customers?page=1&limit=20
```

**Response:**
```json
{
  "items": [
    {
      "id": "CUS-001",
      "name": "Olivia Martin",
      "email": "olivia@example.com"
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 60
}
```

#### Live Booking Updates (SSE)
```
GET /api/events
```

Subscribe to server-sent events. The server pushes booking updates every 15 seconds.

**Event Format:**
```
event: booking.updated
data: {"id":"IM-4821","customer":"Olivia Martin",...,"status":"Completed"}
```

#### Health Check
```
GET /api/health
```

**Response:**
```json
{
  "status": "ok"
}
```

## 🎨 UI/UX Features

### Dashboard Components
1. **Metric Cards**: Quick summary of key metrics with percentage change indicators
2. **Area Chart**: Time series visualization of bookings and revenue
3. **Pie Chart**: Status distribution with interactive tooltips
4. **Service Breakdown**: Horizontal bar chart showing bookings by category
5. **Bookings Table**: 
   - Search across ID, customer, vehicle, service
   - Filter by status
   - Pagination
   - Status badges with color coding
   - Expandable rows (prepared for detail view)
6. **Mechanic Cards**:
   - Avatar with initials
   - Real-time status indicator
   - Job completion counter
   - Current booking reference
7. **Responsive Layout**: 
   - Mobile sidebar navigation
   - Touch-friendly buttons
   - Adaptive grid layout

## 🔄 Live Updates Feature

The dashboard implements Server-Sent Events (SSE) for real-time updates:

1. **Frontend subscribes** to `/api/events` on mount
2. **Backend sends updates** every 15 seconds with random booking status changes
3. **Frontend receives event** → Updates local state → Re-renders UI
4. **Graceful degradation**: If SSE fails, UI still works with manual refresh
5. **Status badge colors** change dynamically when booking status updates

This simulates a real operations system where mechanics update booking statuses as they progress.

## 🏗️ Project Structure

```
instant_mech_dash/
├── app/
│   ├── page.tsx          # Main dashboard component
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Tailwind + custom styles
├── backend/
│   ├── app/
│   │   └── main.py       # FastAPI application
│   ├── seed.py           # MongoDB seed data script
│   └── requirements.txt   # Python dependencies
├── package.json          # Frontend dependencies
├── tsconfig.json         # TypeScript configuration
├── next.config.ts        # Next.js configuration
└── README.md            # This file
```

## 🚢 Deployment

### Frontend Deployment (Vercel)

```bash
# Push to GitHub
git add .
git commit -m "Initial dashboard implementation"
git push origin main

# Deploy on Vercel
# 1. Visit https://vercel.com/new
# 2. Import this GitHub repository
# 3. Set environment variable:
#    NEXT_PUBLIC_API_URL=https://api.instant-mechanic.com
# 4. Deploy
```

### Backend Deployment (AWS EC2)

#### Option 1: Using EC2 + Gunicorn

```bash
# SSH into EC2 instance
ssh -i key.pem ec2-user@your-instance.compute.amazonaws.com

# Clone repository
git clone <repository-url>
cd instant_mech_dash

# Setup Python environment
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt gunicorn

# Create systemd service file
sudo tee /etc/systemd/system/instant-mechanic-api.service > /dev/null <<EOF
[Unit]
Description=Instant Mechanic API
After=network.target

[Service]
User=ec2-user
WorkingDirectory=/home/ec2-user/instant_mech_dash
Environment="MONGODB_URL=mongodb+srv://..."
Environment="MONGODB_DATABASE=instant_mechanic"
Environment="CORS_ORIGINS=https://instant-mechanic.vercel.app"
ExecStart=/home/ec2-user/instant_mech_dash/venv/bin/gunicorn -w 4 -k uvicorn.workers.UvicornWorker backend.app.main:app --bind 0.0.0.0:8000

[Install]
WantedBy=multi-user.target
EOF

# Start service
sudo systemctl start instant-mechanic-api
sudo systemctl enable instant-mechanic-api
```

#### Option 2: Using Docker + AWS ECS

```dockerfile
# Dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ ./backend/

CMD ["uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash
# Build and push to ECR
aws ecr create-repository --repository-name instant-mechanic-api
docker build -t instant-mechanic-api .
docker tag instant-mechanic-api:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/instant-mechanic-api:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/instant-mechanic-api:latest

# Deploy to ECS (use AWS console or CLI)
```

### Database Deployment (MongoDB Atlas)

```bash
# Create MongoDB Atlas cluster
# 1. Visit https://www.mongodb.com/cloud/atlas
# 2. Create a free tier cluster
# 3. Create database user
# 4. Get connection string: mongodb+srv://user:pass@cluster.mongodb.net

# Set environment variable in deployment:
export MONGODB_URL=mongodb+srv://user:pass@cluster.mongodb.net
export MONGODB_DATABASE=instant_mechanic

# Run seed script once to populate
python backend/seed.py
```

## 🤖 AI Usage & Acknowledgments

### How AI Was Used

This project was developed using AI assistance for:

1. **Component Structure**: Initial layout of React components and state management patterns
2. **API Design**: RESTful endpoint structure and data model design
3. **Seed Data Generation**: Using Faker library to create realistic booking, customer, and mechanic data
4. **TypeScript Types**: Defining data models and API response types
5. **Styling**: CSS layout patterns and responsive design techniques
6. **Documentation**: Structure and content for API documentation

### Personal Implementation

The following were personally implemented and understood:

- **Frontend Integration**: Custom API fetching logic with fallback behavior
- **SSE Implementation**: Server-Sent Events subscription and real-time UI updates
- **Responsive Sidebar**: Mobile navigation with backdrop click handling
- **Search and Filter Logic**: Combining multiple filter criteria
- **Error Handling**: Graceful API error handling with console warnings
- **Production Build**: Optimization and TypeScript validation
- **Architecture Decisions**: Designing the fallback system for offline-first development
- **Project Setup**: End-to-end local and production deployment configuration

### Tools Used

- ChatGPT / Claude for code suggestions and debugging
- GitHub Copilot for inline code completions
- Cursor IDE for context-aware editing

## 🧪 Testing

### Manual Testing

```bash
# Test frontend only (demo mode)
npm run dev
# Open http://localhost:3000

# Test API in isolation
uvicorn backend.app.main:app --reload --port 8000
curl http://localhost:8000/api/dashboard

# Test with MongoDB
export MONGODB_URL=mongodb://localhost:27017
python backend/seed.py
uvicorn backend.app.main:app --reload --port 8000
curl http://localhost:8000/api/bookings?limit=10
```

### Testing SSE Events

```bash
# Terminal 1: Start backend
uvicorn backend.app.main:app --reload --port 8000

# Terminal 2: Subscribe to events
curl -N http://localhost:8000/api/events
```

You should see booking status updates every 15 seconds.

### Testing API Search & Filter

```bash
# Search for booking ID
curl "http://localhost:8000/api/bookings?search=IM-4821"

# Filter by status
curl "http://localhost:8000/api/bookings?status=Completed"

# Combine filters
curl "http://localhost:8000/api/bookings?status=Pending&limit=50"

# Update booking status
curl -X PATCH http://localhost:8000/api/bookings/IM-4821/status \
  -H "Content-Type: application/json" \
  -d '{"status":"Assigned"}'
```

## 📊 Performance Considerations

- **Frontend**: Next.js with static generation and incremental static regeneration
- **Backend**: Async Python with uvicorn for handling concurrent requests
- **Database**: MongoDB indexing on frequently queried fields (id, status, customer)
- **API Responses**: Pagination for large datasets (bookings, customers)
- **Caching**: Browser caching for static assets via Vercel CDN
- **SSE**: Limited to 15-second intervals to balance real-time feel vs. server load

## 🔐 Security Considerations

- CORS configured to only allow frontend origin
- No authentication in MVP (would be added for production)
- Input validation via Pydantic models
- MongoDB Atlas credentials never committed to repository
- Environment variables for all sensitive configuration

## 🎯 What's Next

Potential enhancements for future iterations:

1. **Authentication**: JWT-based user authentication with roles (Admin, Dispatcher, Mechanic)
2. **Real-time Map**: Show mechanic locations on a map (Google Maps API)
3. **Notifications**: Push notifications for booking status changes
4. **Mobile App**: React Native version of the dashboard
5. **Advanced Analytics**: Custom date ranges, export to CSV/PDF
6. **Mechanic Assignment**: Drag-and-drop booking assignment to mechanics
7. **Customer Portal**: Allow customers to track their bookings
8. **Payment Integration**: Stripe integration for payment processing
9. **Database Optimization**: Add caching layer (Redis) for frequently accessed data
10. **Automated Testing**: Unit and integration tests with pytest and Vitest

## 📝 License

This project is provided as-is for the Instant Mechanic technical assessment.

---

**Built with ❤️ for a real operations team. Questions? Check the API docs at /docs**
