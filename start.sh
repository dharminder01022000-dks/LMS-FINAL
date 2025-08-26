#!/bin/bash

echo "🚀 Starting Indian Navy Training Platform..."
echo "=========================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is not running. Starting MongoDB..."
    mongod --fork --logpath /tmp/mongod.log
    sleep 2
fi

# Function to check if a port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "❌ Port $1 is already in use. Please stop the service using port $1."
        return 1
    fi
    return 0
}

# Check ports
echo "🔍 Checking ports..."
if ! check_port 3000; then
    exit 1
fi
if ! check_port 5000; then
    exit 1
fi

echo "✅ Ports are available"

# Backend setup
echo ""
echo "🔧 Setting up Backend..."
cd backend

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    npm install
fi

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "⚙️  Creating .env file..."
    cp env.example .env
    echo "📝 Please edit backend/.env with your configuration"
fi

# Seed database
echo "🌱 Seeding database..."
npm run seed

# Start backend
echo "🚀 Starting backend server..."
npm run dev &
BACKEND_PID=$!

cd ..

# Frontend setup
echo ""
echo "🔧 Setting up Frontend..."
cd frontend

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    npm install
fi

# Start frontend
echo "🚀 Starting frontend server..."
npm start &
FRONTEND_PID=$!

cd ..

# Wait a moment for servers to start
sleep 5

echo ""
echo "✅ Indian Navy Training Platform is starting up!"
echo "================================================"
echo "🌐 Frontend: http://localhost:3000"
echo "🔗 Backend API: http://localhost:5000/api"
echo "🏥 Health Check: http://localhost:5000/api/health"
echo ""
echo "🔑 Demo Credentials:"
echo "   Super Admin: admiral.singh@indiannavy.gov.in / password123"
echo "   Admin: captain.kumar@indiannavy.gov.in / password123"
echo "   Training Admin: commander.sharma@indiannavy.gov.in / password123"
echo "   General User: sailor.verma@indiannavy.gov.in / password123"
echo ""
echo "Press Ctrl+C to stop all services"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping services..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Services stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Wait for background processes
wait 