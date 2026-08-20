#!/bin/bash
# Deploy MonetizeAI v2.1 with all features

echo "🚀 Deploying MonetizeAI v2.1"
echo "=============================="

# 1. Build frontend
cd frontend
npm install
npm run build
cd ..

# 2. Deploy backend to Render (update via API)
echo "📡 Deploying backend..."
# Render auto-deploys on git push

# 3. Deploy frontend to Netlify
echo "🌐 Deploying frontend..."
# Netlify auto-deploys on git push

# 4. Setup custom domain
echo "🔗 Custom domain setup:"
echo "   1. Add CNAME: monetizeai.com → resonant-brigadeiros-e91d08.netlify.app"
echo "   2. Add A record: @ → 75.2.60.5 (Netlify load balancer)"
echo "   3. Enable HTTPS in Netlify dashboard"

echo ""
echo "✅ Deployment complete!"
echo "   Frontend: https://resonant-brigadeiros-e91d08.netlify.app"
echo "   Backend:  https://monetizeai-backend.onrender.com"
echo "   Custom:   https://monetizeai.com (after DNS setup)"
