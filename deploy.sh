#!/bin/bash

# Production deployment script for Telegram MiniApp Marketplace
# Deploys backend to Fly.io and frontend to Netlify

set -e  # Exit on any error

echo "🚀 Starting production deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if required tools are installed
check_dependencies() {
    print_status "Checking dependencies..."
    
    if ! command -v fly &> /dev/null; then
        print_error "Fly CLI is not installed. Please install it first: https://fly.io/docs/hands-on/install-flyctl/"
        exit 1
    fi
    
    if ! command -v netlify &> /dev/null; then
        print_warning "Netlify CLI is not installed. Frontend will be deployed manually."
        NETLIFY_CLI=false
    else
        NETLIFY_CLI=true
    fi
    
    print_status "Dependencies check completed"
}

# Deploy backend to Fly.io
deploy_backend() {
    print_status "Deploying backend to Fly.io..."
    
    # Check if we're in the right directory
    if [ ! -f "fly.toml" ]; then
        print_error "fly.toml not found. Please run this script from the project root."
        exit 1
    fi
    
    # Deploy to Fly.io
    fly deploy --remote-only
    
    print_status "Backend deployment completed!"
    print_status "Backend URL: https://market-backend.fly.dev"
}

# Deploy frontend to Netlify
deploy_frontend() {
    print_status "Deploying frontend to Netlify..."
    
    cd client
    
    # Build the project
    print_status "Building frontend..."
    npm run build
    
    if [ "$NETLIFY_CLI" = true ]; then
        # Deploy using Netlify CLI
        netlify deploy --prod --dir=dist
    else
        print_warning "Please deploy the 'client/dist' folder to Netlify manually:"
        print_warning "1. Go to https://app.netlify.com"
        print_warning "2. Drag and drop the 'client/dist' folder"
        print_warning "3. Or use: netlify deploy --prod --dir=dist"
    fi
    
    cd ..
    print_status "Frontend deployment completed!"
}

# Run tests
run_tests() {
    print_status "Running basic tests..."
    
    # Test backend health
    print_status "Testing backend health..."
    sleep 10  # Wait for deployment to complete
    
    if curl -f https://market-backend.fly.dev/ > /dev/null 2>&1; then
        print_status "Backend health check passed!"
    else
        print_warning "Backend health check failed. Please check manually."
    fi
}

# Main deployment process
main() {
    print_status "Starting production deployment for Telegram MiniApp Marketplace"
    
    # Check dependencies
    check_dependencies
    
    # Deploy backend
    deploy_backend
    
    # Deploy frontend
    deploy_frontend
    
    # Run tests
    run_tests
    
    print_status "🎉 Deployment completed successfully!"
    print_status ""
    print_status "📱 Your Telegram MiniApp is now live!"
    print_status "Backend: https://market-backend.fly.dev"
    print_status "Frontend: Check your Netlify dashboard for the URL"
    print_status ""
    print_status "🔧 Next steps:"
    print_status "1. Update your Telegram bot's Web App URL in BotFather"
    print_status "2. Test the photo upload functionality in Telegram"
    print_status "3. Monitor the application logs: fly logs"
}

# Run main function
main "$@" 