# RTPVP - Resilient Transport Protocol Visualization Platform

Production-grade resilient communication protocol with advanced security features and network simulation capabilities.

## 🎯 Features

### 🔐 Security
- **AES-256-GCM Encryption** with per-packet IVs
- **Token-based Authentication** with timing-safe verification
- **Keep-alive Heartbeats** for connection management
- **Secure Connection Lifecycle** handling

### 🌐 Geo-Firewall Simulation
- **10 Regional Network Presets** with realistic conditions
- **Deep Packet Inspection (DPI)** simulation
- **Firewall Bypass** capabilities (60-90% with encryption)
- **Regional Blocking** based on firewall strictness

### 📊 Real-Time Monitoring
- **Live Packet Statistics** and visualization
- **Performance Charts** (RTT, throughput)
- **Packet Flow Logging** with detailed information
- **Connection Status** monitoring

### 🎯 TCP-like Reliability
- **Sequence Numbers** and ACKs
- **Automatic Retransmissions**
- **Congestion Control** (slow start, avoidance, fast recovery)
- **Adaptive Timeout Management**

### 🛡️ Stealth Mode
- **Traffic Normalization** (common packet sizes)
- **Adaptive Timing** based on network conditions
- **Quiet Mode** for reduced transmission rate

## 🏗️ Architecture

### Frontend
- **Next.js 16** with App Router
- **TypeScript 5** for type safety
- **Tailwind CSS 4** for styling
- **shadcn/ui** components
- **Real-time charts** with Canvas API

### Backend
- **Bun** runtime for performance
- **Socket.io** for WebSocket communication
- **Express** for HTTP endpoints
- **Node.js Crypto** for encryption

## 🚀 Quick Start

### Prerequisites
- Bun or Node.js 18+
- WebSocket-enabled browser

### Installation

```bash
# Install dependencies
bun install

# Start frontend development server
bun run dev
```

Frontend runs on: **http://localhost:3000**

### Backend Service

```bash
cd mini-services/transport-service
bun install
bun run dev
```

Backend runs on: **http://localhost:3003**

## 📦 Deployment

### Frontend Deployment

#### Vercel
1. Push code to GitHub
2. Import repository in Vercel
3. Deploy automatically

#### Netlify
1. Push code to GitHub
2. Import repository in Netlify
3. Deploy automatically

#### Manual
```bash
bun run build
bun start
```

### Backend Deployment

Requires WebSocket-supporting hosting:
- Railway
- Render
- Heroku
- Or any VPS with Node.js

## 🌍 Regional Presets

- **North America**: High-speed fiber, 2% loss, 50ms delay
- **Europe**: Well-developed infrastructure, 3% loss, 80ms delay
- **Asia-Pacific**: Variable quality, 5% loss, 150ms delay
- **China**: Great Firewall environment, 8% loss, 200ms delay
- **Russia**: Sovereign internet restrictions, 10% loss, 180ms delay
- **Middle East**: Regional filtering, 7% loss, 120ms delay
- **South America**: Developing infrastructure, 6% loss, 140ms delay
- **Africa**: Limited connectivity, 12% loss, 250ms delay
- **Iran**: Strict internet filtering, 15% loss, 300ms delay
- **Custom**: User-defined network conditions

## 🔧 Configuration

### Environment Variables

```env
# Backend (optional)
ENCRYPTION_KEY=your-secret-key
AUTH_TOKEN=your-auth-token

# Frontend
DATABASE_URL="file:./db/custom.db"
```

## 📊 Metrics Tracked

- Packets sent/received/lost
- Retransmissions
- Current & Average RTT
- Throughput (KB/s)
- Firewall blocks
- Inspection events
- Blocks bypassed
- Bytes encrypted
- Active connections

## 🎨 Features Available

### Network Simulation Controls
- **Packet Loss**: 0-50% adjustable
- **Network Delay**: 0-1000ms adjustable
- **Jitter**: 0-200ms adjustable

### Protocol Features
- **Stealth Mode**: Toggle on/off
- **Adaptive Timing**: Toggle on/off
- **Region Selection**: 10 presets
- **Encryption**: AES-256-GCM

### Visualization
- **Real-time Packet Flow**: Live logging
- **Performance Charts**: RTT and throughput over time
- **Statistics Dashboard**: All metrics at a glance
- **Protocol Status**: Connection state and features

## 📁 Project Structure

```
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx           # Main dashboard
│   │   └── layout.tsx         # App layout
│   └── components/
│       ├── ui/                # shadcn/ui components
│       └── real-time-chart.tsx # Performance charts
├── mini-services/
│   └── transport-service/     # Backend WebSocket service
│       ├── index.ts          # Main service code
│       └── package.json      # Backend dependencies
├── public/                    # Static assets
├── package.json              # Frontend dependencies
├── next.config.ts            # Next.js configuration
└── tsconfig.json             # TypeScript configuration
```

## 🔒 Security Features

- Per-packet unique IVs
- GCM mode for authenticated encryption
- Timing-safe token comparison
- Connection lifecycle management
- Graceful shutdown handling

## 🚦 Usage

1. **Start Backend Service**
   ```bash
   cd mini-services/transport-service
   bun run dev
   ```

2. **Start Frontend**
   ```bash
   bun run dev
   ```

3. **Open Dashboard**
   - Navigate to http://localhost:3000
   - Click "Connect" to establish WebSocket connection
   - Select regional preset or configure manually
   - Send messages to test the protocol
   - Monitor real-time statistics

## 🎯 Use Cases

- **Testing network resilience** in challenging environments
- **Simulating geo-blocking** for research
- **Developing reliable protocols** for lossy networks
- **Educational purposes** for understanding TCP-like protocols
- **Performance analysis** of transport layers

## 📝 License

MIT License

## 🤝 Contributing

Contributions welcome! Please feel free to submit a Pull Request.

---

Built with Next.js, Bun, and Socket.io