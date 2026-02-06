#!/bin/bash

echo "🎯 Job Matcher - Quick Start Script"
echo "===================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if MongoDB is installed
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB is not installed locally."
    echo "   You can either:"
    echo "   1. Install MongoDB from https://www.mongodb.com/try/download/community"
    echo "   2. Use MongoDB Atlas (cloud) and update MONGODB_URI in backend/.env"
    echo ""
fi

# Create .env if it doesn't exist
if [ ! -f backend/.env ]; then
    echo "📝 Creating backend/.env file..."
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env - Please update with your API keys"
    echo ""
fi

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Update backend/.env with your:"
echo "      - MongoDB URI (if using Atlas)"
echo "      - Anthropic API key (get from https://console.anthropic.com/)"
echo "      - Email credentials (optional, for notifications)"
echo ""
echo "   2. Start MongoDB (if running locally):"
echo "      mongod"
echo ""
echo "   3. Start the backend (in one terminal):"
echo "      cd backend && npm start"
echo ""
echo "   4. Start the frontend (in another terminal):"
echo "      cd frontend && npm start"
echo ""
echo "   5. Open http://localhost:3000 in your browser"
echo ""
echo "🎉 Happy job hunting!"