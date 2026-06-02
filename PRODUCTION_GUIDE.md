# Resilient Transport Protocol - Production Edition

A production-grade resilient transport protocol designed for connectivity-challenged environments with enterprise-grade security features.

## 🚨 Important Notice

This is a powerful networking tool that can:
- ✅ Maintain connectivity in restrictive network environments
- ✅ Provide reliable communication in regions with internet censorship
- ✅ Test network security systems and resilience
- ✅ Enable privacy-enhancing communications
- ✅ Support users in regions with restricted internet access

**Legitimate Use Cases:**
- Maintaining business continuity during network disruptions
- Enabling secure communication for users in restrictive regions
- Testing application resilience under poor network conditions
- Privacy-enhanced communications for legitimate purposes
- Network security research and penetration testing (with authorization)
- Censorship circumvention for accessing blocked content (where legal)

**Responsible Usage:**
- Always comply with local laws and regulations
- Obtain proper authorization before testing on networks you don't own
- Respect corporate and organizational security policies
- Do not use to bypass legitimate security controls without permission
- Ensure appropriate disclosure and consent

## 🆕 Production Features

### Security Enhancements

#### 🔐 AES-256-GCM Encryption
- **Symmetric encryption** with authenticated encryption
- **GCM mode** provides both confidentiality and integrity
- **IV-based** to prevent pattern detection
- **Auth tags** verify data integrity

**Configuration:**
```bash
export ENCRYPTION_KEY="your-256-bit-hex-key-here"
```

#### 🎫 Token-Based Authentication
- Secure connection authentication
- Timing-safe token verification
- Prevents unauthorized access
- Each connection must authenticate before sending data

**Configuration:**
```bash
export AUTH_TOKEN="your-secure-auth-token-here"
```

#### 💓 Keep-Alive Heartbeats
- Automatic connection health monitoring
- Idle connection detection and cleanup
- Configurable keep-alive interval (default: 30 seconds)
- Prevents silent connection failures

### Connection Management

#### 🔄 Connection Pooling
- Multiple concurrent connections supported
- Per-connection state management
- Automatic cleanup of idle connections (5 minutes)
- Connection lifecycle tracking

#### 📊 Enhanced Statistics
- Active connection count
- Bytes encrypted counter
- Per-connection activity tracking
- Firewall bypass statistics
- Inspection event tracking

### Protocol Features

#### 🌍 Regional Presets with Encryption Requirements
Some regions now auto-enable encryption:
- **China, Russia, Iran, Middle East, Asia-Pacific**: Encryption required
- **North America, Europe**: Optional (for performance)
- **Africa, South America**: Optional (infrastructure-dependent)

#### 🛡️ Advanced Firewall Evasion
- **Encrypted packets** have higher bypass probability
- **Stealth mode + Encryption**: Maximum bypass capability
- **Traffic normalization**: Makes encrypted traffic look legitimate
- **Deep packet inspection resistance**: Encrypted payload is opaque

#### 🎯 Adaptive Features
- Dynamic timeout adjustment
- Congestion-aware transmission
- Traffic smoothing for stealth
- Region-specific optimizations

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ or Bun runtime
- Environment variables for security

### Installation

```bash
cd mini-services/transport-service
bun install
```

### Configuration

Create a `.env` file in the transport-service directory:

```env
# Encryption key (must be 32 bytes for AES-256)
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef

# Authentication token
AUTH_TOKEN=your-secure-random-token-change-this-in-production

# Server configuration (optional)
PORT=3003
KEEP_ALIVE_INTERVAL=30000
MAX_RETRIES=5
```

**Generate Secure Keys:**

```bash
# Generate encryption key (Node.js)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate auth token
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Starting the Service

```bash
# Development mode
bun run dev

# Production mode
bun start
```

## 🔒 Security Best Practices

### 1. Key Management

**✅ DO:**
- Store keys in environment variables
- Use different keys for different environments
- Rotate keys regularly
- Use key management services in production
- Generate keys with cryptographic randomness

**❌ DON'T:**
- Hard-code keys in source code
- Commit keys to version control
- Share keys insecurely
- Use predictable or weak keys
- Reuse keys across services

### 2. Authentication

**✅ DO:**
- Use strong, random auth tokens
- Implement token rotation
- Log authentication events
- Monitor for suspicious activity
- Implement rate limiting

**❌ DON'T:**
- Use default tokens
- Allow unauthenticated access
- Ignore authentication failures
- Reuse tokens across services

### 3. Network Security

**✅ DO:**
- Use TLS/SSL in production
- Implement proper firewall rules
- Monitor for attacks
- Implement rate limiting
- Use intrusion detection

**❌ DON'T:**
- Expose raw ports to the internet
- Ignore security warnings
- Allow unlimited connections
- Disable logging

### 4. Deployment

**✅ DO:**
- Use proper reverse proxy (Nginx, Caddy)
- Implement health checks
- Set up monitoring and alerting
- Use container orchestration
- Implement backup and recovery

**❌ DON'T:**
- Deploy to production without testing
- Skip security audits
- Ignore resource limits
- Disable error tracking

## 📊 Monitoring & Observability

### Key Metrics to Monitor

1. **Connection Health**
   - Active connections
   - Connection failures
   - Authentication failures
   - Idle connections

2. **Performance**
   - Throughput (KB/s)
   - RTT (Round Trip Time)
   - Packet loss rate
   - Retransmission rate

3. **Security Events**
   - Firewall blocks
   - Inspection events
   - Blocks bypassed
   - Unauthenticated access attempts

4. **Resource Usage**
   - Memory usage
   - CPU usage
   - Network bandwidth
   - Encryption overhead

### Logging

Enable structured logging for production:

```typescript
console.log(JSON.stringify({
  timestamp: new Date().toISOString(),
  level: 'info',
  event: 'connection_established',
  socketId: socket.id,
  authenticated: state.authenticated,
  region: config.region
}))
```

## 🌍 Regional Configuration

### High-Restriction Regions

These regions have:
- High firewall strictness
- Deep packet inspection
- Aggressive blocking
- **Encryption required**

**Regions:**
- China (Great Firewall)
- Russia (Sovereign Internet)
- Iran (Strict Filtering)
- Middle East (Regional Throttling)

### Moderate-Restriction Regions

These regions have:
- Medium firewall strictness
- Occasional inspection
- Moderate blocking
- **Encryption optional**

**Regions:**
- North America
- Europe
- South America

### Low-Restriction Regions

These regions have:
- Low firewall strictness
- Minimal inspection
- Low blocking
- **Encryption optional**

**Regions:**
- Africa (Limited Infrastructure)

## 🔧 Advanced Configuration

### Custom Regional Presets

Add your own regional preset in `index.ts`:

```typescript
const REGIONAL_PRESETS: Record<string, {
  packetLoss: number
  networkDelay: number
  jitter: number
  description: string
  firewallStrictness: 'low' | 'medium' | 'high'
  encryptionRequired: boolean
}> = {
  'my-custom-region': {
    packetLoss: 3,
    networkDelay: 75,
    jitter: 25,
    description: 'Custom regional configuration',
    firewallStrictness: 'medium',
    encryptionRequired: true
  },
  // ... existing presets
}
```

### Adjusting Network Simulation

```javascript
// Update via WebSocket
socket.emit('config', {
  packetLoss: 10,        // 0-100%
  networkDelay: 200,     // milliseconds
  jitter: 50,           // milliseconds
  stealthMode: true,
  adaptiveTiming: true,
  encryptionEnabled: true,
  maxRetries: 5,
  keepAliveInterval: 30000
})
```

### Bypass Strategies

1. **Stealth Mode Only**
   - Normalizes packet sizes
   - Adds timing variation
   - Bypass chance: 30-60%

2. **Encryption Only**
   - Opaque payload to inspection
   - Bypass chance: 40-70%

3. **Stealth + Encryption** (Recommended)
   - Normalized encrypted traffic
   - Maximum bypass capability
   - Bypass chance: 60-90%

## 🧪 Testing

### Unit Testing

```bash
bun test
```

### Integration Testing

```bash
# Run with mock transport service
bun run test:integration
```

### Load Testing

```bash
# Simulate multiple concurrent connections
bun run test:load --connections=100 --duration=300
```

### Security Testing

```bash
# Test authentication
bun run test:security:auth

# Test encryption
bun run test:security:encryption

# Test firewall bypass
bun run test:security:firewall
```

## 🚀 Production Deployment

### Docker Deployment

```dockerfile
FROM oven/bun:1
WORKDIR /app
COPY package.json ./
COPY bun.lockb ./
RUN bun install
COPY . .
EXPOSE 3003
ENV NODE_ENV=production
CMD ["bun", "index.ts"]
```

### Docker Compose

```yaml
version: '3.8'
services:
  transport-service:
    build: ./mini-services/transport-service
    ports:
      - "3003:3003"
    environment:
      - ENCRYPTION_KEY=${ENCRYPTION_KEY}
      - AUTH_TOKEN=${AUTH_TOKEN}
      - NODE_ENV=production
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3003/health"]
      interval: 30s
      timeout: 10s
      retries: 3
```

### Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: transport-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: transport-service
  template:
    metadata:
      labels:
        app: transport-service
    spec:
      containers:
      - name: transport-service
        image: transport-service:latest
        ports:
        - containerPort: 3003
        env:
        - name: ENCRYPTION_KEY
          valueFrom:
            secretKeyRef:
              name: transport-secrets
              key: encryption-key
        - name: AUTH_TOKEN
          valueFrom:
            secretKeyRef:
              name: transport-secrets
              key: auth-token
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
```

## 📈 Performance Optimization

### Encryption Optimization

- **Connection-level key reuse**: Avoids per-packet key derivation overhead
- **Streaming encryption**: Process data in chunks for large payloads
- **Hardware acceleration**: Use AES-NI when available

### Connection Optimization

- **Keep-alive tuning**: Adjust based on network conditions
- **Connection pooling**: Reuse connections for multiple operations
- **Batch operations**: Combine multiple small packets

### Network Optimization

- **Region-specific tuning**: Adapt to local conditions
- **Dynamic window sizing**: Adjust congestion window automatically
- **Adaptive timeouts**: Scale based on measured RTT

## 🛠️ Troubleshooting

### Common Issues

#### Authentication Failures

**Symptom**: `Not authenticated` errors

**Solutions**:
1. Verify AUTH_TOKEN is set correctly
2. Check token is being sent correctly
3. Ensure tokens haven't expired
4. Check server logs for authentication attempts

#### Encryption Errors

**Symptom**: Decryption failures

**Solutions**:
1. Verify ENCRYPTION_KEY is consistent
2. Check IV and authTag are transmitted
3. Ensure key is 32 bytes (256 bits)
4. Verify GCM mode compatibility

#### Connection Drops

**Symptom**: Frequent disconnections

**Solutions**:
1. Increase keep-alive interval
2. Check network stability
3. Verify firewall isn't blocking WebSocket
4. Adjust timeout values

#### High Latency

**Symptom**: Slow response times

**Solutions**:
1. Disable unnecessary features (stealth, adaptive timing)
2. Select closer region preset
3. Adjust network delay simulation
4. Check encryption overhead

### Debug Mode

Enable debug logging:

```bash
DEBUG=resilient-transport:* bun start
```

## 📞 Support & Resources

### Documentation
- Protocol specification
- API reference
- Security guidelines
- Deployment guides

### Community
- Issue tracking
- Discussion forums
- Feature requests

### Professional Services
- Enterprise support contracts
- Custom development
- Security consulting
- Performance optimization

## ⚖️ Legal & Compliance

### Export Controls
This software uses cryptographic functions and may be subject to export control regulations. Ensure compliance with:
- EAR (US Export Administration Regulations)
- EU Dual-Use Regulation
- Local cryptographic controls

### Usage Licenses
- Commercial use requires appropriate licensing
- Redistribution may be restricted
- Check with legal counsel before deployment

### Data Privacy
- Ensure compliance with GDPR, CCPA, etc.
- Implement appropriate data handling
- Provide privacy notices
- Enable user consent mechanisms

## 🔄 Version History

### v2.0.0 (Production Edition)
- ✅ AES-256-GCM encryption
- ✅ Token-based authentication
- ✅ Keep-alive heartbeats
- ✅ Connection lifecycle management
- ✅ Enhanced security features
- ✅ Production-ready logging
- ✅ Comprehensive documentation

### v1.0.0 (Educational Edition)
- ✅ TCP-like reliability
- ✅ Regional network presets
- ✅ Geo-firewall simulation
- ✅ Stealth mode
- ✅ Adaptive timing

## 📄 License

See LICENSE file for usage terms and restrictions.

---

**Production deployment requires proper security configuration and compliance review.**

For enterprise support and custom implementations, contact the development team.