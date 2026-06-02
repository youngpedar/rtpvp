# Resilient Transport Protocol - Deployment Guide

## Deployment Overview

This project consists of two independent services:

### Frontend (Next.js)
- **Current Deployment**: Fully deployed and operational
- **Port**: 3000 (or as configured by platform)
- **Features**: UI interface, visualization, system status

### Backend (Transport Service)
- **Status**: Requires separate deployment
- **Port**: 3003 (or configurable)
- **Features**: WebSocket server, encryption, network simulation

## Current State

✅ **Frontend Deployment**: Successful
- Build compiles without errors
- Static pages generated successfully
- Responsive design works
- Gracefully handles missing backend

⚠️ **Backend Service**: Not Deployed
- Requires separate WebSocket server deployment
- Frontend automatically detects and adapts to backend availability

## How It Works

### Frontend-Only Mode (Current)
When deployed without backend:
- Shows system architecture and feature overview
- Displays deployment status indicators
- Provides deployment instructions
- All UI components render correctly
- Fully responsive design maintained

### Full System Mode (With Backend)
When backend is connected:
- Enables real-time packet monitoring
- Shows live statistics
- Allows network simulation controls
- Regional presets become functional
- Real-time charts display data

## Deployment Architecture

```
[Frontend - Next.js] ←→ [WebSocket Connection] ←→ [Backend - Transport Service]
(Port 3000)             (Auto-detect)                (Port 3003)
```

## For Full Functionality

To enable all features, deploy the backend service separately:

1. **Backend Service Deployment**:
   ```bash
   cd mini-services/transport-service
   bun install
   bun start
   ```

2. **Configure WebSocket Connection**:
   - Update the WebSocket endpoint in frontend
   - Ensure CORS is configured correctly
   - Match ports and protocols

3. **Environment Variables** (Backend):
   ```
   ENCRYPTION_KEY=your-secret-key
   AUTH_TOKEN=your-auth-token
   ```

## Platform Compatibility

This deployment is compatible with:
- ✅ Vercel
- ✅ Netlify
- ✅ Cloudflare Pages
- ✅ Railway
- ✅ Any Next.js hosting platform

## Features Always Available

Even in frontend-only mode, the following work:
- ✅ Responsive UI design
- ✅ Dark mode support
- ✅ Component library (shadcn/ui)
- ✅ Type-safe components
- ✅ Build optimization
- ✅ SEO-friendly structure

## Next Steps

Option 1: **Frontend Only** (Current)
- No additional action needed
- Users see informative overview
- Ready for backend integration

Option 2: **Full System**
- Deploy backend service to hosting platform
- Configure WebSocket connection
- Enable full protocol simulation features

## Build Verification

```bash
# Build successful
✓ Compiled successfully in 3.1s
✓ Generating static pages (4/4) in 195.1ms

# Routes generated
○ / (Static)
○ /_not-found (Static)
ƒ /api (Dynamic)
```

## Support

For issues or questions:
1. Check if frontend is loading (should see status page)
2. Verify build output matches expected routes
3. Ensure all dependencies are installed
4. Review deployment platform logs for specific errors