#!/bin/bash
# Quick start script for local development

echo "🚀 Starting Instant Mechanic Dashboard (Local Development)"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    exit 1
fi

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed"
    exit 1
fi

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
npm install > /dev/null 2>&1

# Setup Python environment
echo "📦 Setting up Python environment..."
if [ ! -d ".venv" ]; then
    python3 -m venv .venv
fi

# Activate virtual environment
source .venv/bin/activate

# Install backend dependencies
echo "📦 Installing backend dependencies..."
pip install -q -r backend/requirements.txt

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎯 To start development:"
echo "   Terminal 1: npm run dev"
echo "   Terminal 2: source .venv/bin/activate && uvicorn backend.app.main:app --reload --port 8000"
echo ""
echo "📍 Frontend: http://localhost:3000"
echo "📍 API:      http://localhost:8000"
echo "📍 API Docs: http://localhost:8000/docs"
echo ""
echo "Optional: Setup MongoDB"
echo "  export MONGODB_URL=mongodb://localhost:27017"
echo "  python backend/seed.py"
