import { createServer } from 'http'
import { Server } from 'socket.io'
import express from 'express'
import { createCipheriv, createDecipheriv, randomBytes, scryptSync, timingSafeEqual } from 'crypto'

// ============== Cryptographic Security ==============

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || scryptSync('resilient-transport-key', 'salt', 32)
const AUTH_TOKEN = process.env.AUTH_TOKEN || 'default-auth-token-change-in-production'

class CryptoManager {
  private key: Buffer

  constructor(key: Buffer) {
    this.key = key
  }

  encrypt(data: string): { encrypted: string; iv: string; authTag: string } {
    const iv = randomBytes(12)
    const cipher = createCipheriv('aes-256-gcm', this.key, iv)
    
    let encrypted = cipher.update(data, 'utf8', 'hex')
    encrypted += cipher.final('hex')
    
    const authTag = cipher.getAuthTag()
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    }
  }

  decrypt(encryptedData: string, ivHex: string, authTagHex: string): string {
    const iv = Buffer.from(ivHex, 'hex')
    const authTag = Buffer.from(authTagHex, 'hex')
    
    const decipher = createDecipheriv('aes-256-gcm', this.key, iv)
    decipher.setAuthTag(authTag)
    
    let decrypted = decipher.update(encryptedData, 'hex', 'utf8')
    decrypted += decipher.final('utf8')
    
    return decrypted
  }

  generateAuthToken(): string {
    return randomBytes(32).toString('hex')
  }

  verifyToken(token: string): boolean {
    return timingSafeEqual(
      Buffer.from(token, 'utf8'),
      Buffer.from(AUTH_TOKEN, 'utf8')
    )
  }
}

const cryptoManager = new CryptoManager(ENCRYPTION_KEY)

// ============== Types & Interfaces ==============

interface TransportPacket {
  sequence: number
  ack: number | null
  data: string
  timestamp: number
  flags: {
    syn: boolean
    ack: boolean
    fin: boolean
    rst: boolean
    encrypted: boolean
  }
  size: number
  iv?: string
  authTag?: string
}

interface NetworkConfig {
  packetLoss: number
  networkDelay: number
  jitter: number
  stealthMode: boolean
  adaptiveTiming: boolean
  region?: string
  geoFirewallActive: boolean
  firewallInspection: boolean
  encryptionEnabled: boolean
  maxRetries: number
  keepAliveInterval: number
}

interface ProtocolStats {
  packetsSent: number
  packetsReceived: number
  packetsLost: number
  retransmissions: number
  currentRTT: number
  avgRTT: number
  throughput: number
  stealthMode: boolean
  adaptiveTiming: boolean
  firewallBlocks: number
  inspectionEvents: number
  bypassedBlocks: number
  currentRegion?: string
  encryptionEnabled: boolean
  activeConnections: number
  bytesEncrypted: number
}

interface ConnectionState {
  sendSequence: number
  receiveSequence: number
  lastAck: number
  unackedPackets: Map<number, { packet: TransportPacket; sendTime: number }>
  rttHistory: number[]
  congestionWindow: number
  ssthresh: number
  bytesInFlight: number
  authenticated: boolean
  authToken: string
  lastActivity: number
}

// ============== Regional Presets ==============

const REGIONAL_PRESETS: Record<string, {
  packetLoss: number
  networkDelay: number
  jitter: number
  description: string
  firewallStrictness: 'low' | 'medium' | 'high'
  encryptionRequired: boolean
}> = {
  'custom': {
    packetLoss: 5,
    networkDelay: 100,
    jitter: 20,
    description: 'Custom network conditions',
    firewallStrictness: 'medium',
    encryptionRequired: false
  },
  'north-america': {
    packetLoss: 2,
    networkDelay: 50,
    jitter: 10,
    description: 'High-speed fiber networks (US/Canada)',
    firewallStrictness: 'medium',
    encryptionRequired: false
  },
  'europe': {
    packetLoss: 3,
    networkDelay: 80,
    jitter: 15,
    description: 'Well-developed infrastructure (EU)',
    firewallStrictness: 'medium',
    encryptionRequired: false
  },
  'asia-pacific': {
    packetLoss: 5,
    networkDelay: 150,
    jitter: 30,
    description: 'Variable quality (Australia, Japan, Singapore)',
    firewallStrictness: 'high',
    encryptionRequired: true
  },
  'china': {
    packetLoss: 8,
    networkDelay: 200,
    jitter: 40,
    description: 'Great Firewall environment',
    firewallStrictness: 'high',
    encryptionRequired: true
  },
  'russia': {
    packetLoss: 10,
    networkDelay: 180,
    jitter: 50,
    description: 'Sovereign internet restrictions',
    firewallStrictness: 'high',
    encryptionRequired: true
  },
  'middle-east': {
    packetLoss: 7,
    networkDelay: 120,
    jitter: 35,
    description: 'Regional filtering and throttling',
    firewallStrictness: 'high',
    encryptionRequired: true
  },
  'south-america': {
    packetLoss: 6,
    networkDelay: 140,
    jitter: 40,
    description: 'Developing infrastructure',
    firewallStrictness: 'medium',
    encryptionRequired: false
  },
  'africa': {
    packetLoss: 12,
    networkDelay: 250,
    jitter: 60,
    description: 'Limited connectivity regions',
    firewallStrictness: 'low',
    encryptionRequired: false
  },
  'iran': {
    packetLoss: 15,
    networkDelay: 300,
    jitter: 80,
    description: 'Strict internet filtering',
    firewallStrictness: 'high',
    encryptionRequired: true
  }
}

// ============== Transport Protocol Implementation ==============

class ResilientTransport {
  private config: NetworkConfig = {
    packetLoss: 5,
    networkDelay: 100,
    jitter: 20,
    stealthMode: false,
    adaptiveTiming: false,
    region: 'custom',
    geoFirewallActive: false,
    firewallInspection: false,
    encryptionEnabled: false,
    maxRetries: 5,
    keepAliveInterval: 30000
  }

  private stats: ProtocolStats = {
    packetsSent: 0,
    packetsReceived: 0,
    packetsLost: 0,
    retransmissions: 0,
    currentRTT: 0,
    avgRTT: 0,
    throughput: 0,
    stealthMode: false,
    adaptiveTiming: false,
    firewallBlocks: 0,
    inspectionEvents: 0,
    bypassedBlocks: 0,
    currentRegion: 'custom',
    encryptionEnabled: false,
    activeConnections: 0,
    bytesEncrypted: 0
  }

  private connections = new Map<string, ConnectionState>()
  private packetLog: Array<{
    id: string
    type: 'sent' | 'received' | 'retransmitted' | 'lost'
    sequence: number
    ack: number | null
    size: number
    timestamp: number
    stealth: boolean
    encrypted: boolean
    region?: string
  }> = []

  private bytesTransferred = 0
  private throughputStart = Date.now()
  private io: Server

  constructor(io: Server) {
    this.io = io
  }

  // ============== Configuration ==============

  updateConfig(newConfig: Partial<NetworkConfig>) {
    this.config = { ...this.config, ...newConfig }
    this.stats.stealthMode = this.config.stealthMode
    this.stats.adaptiveTiming = this.config.adaptiveTiming
    this.stats.encryptionEnabled = this.config.encryptionEnabled
    console.log('Config updated:', {
      ...this.config,
      // Don't log sensitive data
      encryptionEnabled: this.config.encryptionEnabled
    })
  }

  getConfig(): NetworkConfig {
    return { ...this.config }
  }

  getStats(): ProtocolStats {
    const elapsed = (Date.now() - this.throughputStart) / 1000
    if (elapsed > 0) {
      this.stats.throughput = (this.bytesTransferred / 1024) / elapsed
    }

    this.stats.activeConnections = this.connections.size
    return { ...this.stats }
  }

  getPacketLog() {
    return this.packetLog.slice(-100)
  }

  // ============== Authentication ==============

  authenticateConnection(socketId: string, token: string): boolean {
    const state = this.getConnection(socketId)
    if (!state) return false

    const isValid = cryptoManager.verifyToken(token)
    state.authenticated = isValid
    state.authToken = isValid ? token : ''
    
    if (isValid) {
      console.log(`✓ Connection ${socketId} authenticated`)
    } else {
      console.log(`✗ Connection ${socketId} authentication failed`)
    }
    
    return isValid
  }

  // ============== Geolocation & Firewall ==============

  applyRegionPreset(region: string) {
    const preset = REGIONAL_PRESETS[region]
    if (!preset) {
      console.log('Unknown region:', region)
      return
    }

    this.config.region = region
    this.config.packetLoss = preset.packetLoss
    this.config.networkDelay = preset.networkDelay
    this.config.jitter = preset.jitter
    
    if (preset.firewallStrictness === 'high') {
      this.config.geoFirewallActive = true
      this.config.firewallInspection = true
    }

    if (preset.encryptionRequired && !this.config.encryptionEnabled) {
      this.config.encryptionEnabled = true
      console.log('🔒 Encryption auto-enabled for region:', region)
    }

    this.stats.currentRegion = region
    this.stats.encryptionEnabled = this.config.encryptionEnabled
    console.log(`Applied region preset: ${region}`)
    console.log('  - Packet Loss:', preset.packetLoss + '%')
    console.log('  - Delay:', preset.networkDelay + 'ms')
    console.log('  - Jitter:', preset.jitter + 'ms')
    console.log('  - Firewall:', preset.firewallStrictness)
    console.log('  - Encryption:', this.config.encryptionEnabled)
  }

  getRegionPreset(region: string) {
    return REGIONAL_PRESETS[region] || null
  }

  getAllRegions() {
    return Object.keys(REGIONAL_PRESETS).map(key => ({
      id: key,
      ...REGIONAL_PRESETS[key]
    }))
  }

  private shouldFirewallBlock(packet: TransportPacket): { blocked: boolean; reason?: string } {
    if (!this.config.geoFirewallActive) {
      return { blocked: false }
    }

    const region = this.config.region || 'custom'
    const preset = REGIONAL_PRESETS[region]
    
    if (!preset) return { blocked: false }

    if (this.config.stealthMode || packet.flags.encrypted) {
      const bypassChance = preset.firewallStrictness === 'high' ? 0.4 : 0.7
      if (Math.random() < bypassChance) {
        this.stats.bypassedBlocks++
        return { blocked: false }
      }
    }

    const blockProbability = preset.firewallStrictness === 'high' ? 0.12 : 
                             preset.firewallStrictness === 'medium' ? 0.03 : 0.005

    if (Math.random() < blockProbability) {
      this.stats.firewallBlocks++
      return { 
        blocked: true,
        reason: `Geo-firewall block (${region}, strictness: ${preset.firewallStrictness})`
      }
    }

    return { blocked: false }
  }

  private shouldFirewallInspect(): boolean {
    if (!this.config.firewallInspection) return false

    const region = this.config.region || 'custom'
    const preset = REGIONAL_PRESETS[region]
    
    if (!preset) return false

    const inspectProbability = preset.firewallStrictness === 'high' ? 0.25 : 
                                preset.firewallStrictness === 'medium' ? 0.08 : 0.015

    if (Math.random() < inspectProbability) {
      this.stats.inspectionEvents++
      return true
    }

    return false
  }

  // ============== Connection Management ==============

  createConnection(socketId: string): ConnectionState {
    const state: ConnectionState = {
      sendSequence: Math.floor(Math.random() * 10000),
      receiveSequence: 0,
      lastAck: -1,
      unackedPackets: new Map(),
      rttHistory: [],
      congestionWindow: 10,
      ssthresh: 100,
      bytesInFlight: 0,
      authenticated: false,
      authToken: '',
      lastActivity: Date.now()
    }
    this.connections.set(socketId, state)
    return state
  }

  getConnection(socketId: string): ConnectionState | undefined {
    return this.connections.get(socketId)
  }

  removeConnection(socketId: string) {
    this.connections.delete(socketId)
  }

  // ============== Traffic Normalization (Stealth) ==============

  private normalizePacketSize(originalSize: number): number {
    if (!this.config.stealthMode) return originalSize

    const commonSizes = [64, 128, 256, 512, 1024, 1448, 1500]
    
    let normalized = commonSizes[0]
    let minDiff = Math.abs(originalSize - commonSizes[0])
    
    for (const size of commonSizes) {
      const diff = Math.abs(originalSize - size)
      if (diff < minDiff) {
        minDiff = diff
        normalized = size
      }
    }

    return normalized
  }

  private calculateAdaptiveDelay(): number {
    if (!this.config.adaptiveTiming) return 0

    const state = Array.from(this.connections.values())[0]
    if (!state || state.rttHistory.length === 0) return 0

    const avgRtt = state.rttHistory.reduce((a, b) => a + b, 0) / state.rttHistory.length
    const jitterAmount = (Math.random() - 0.5) * this.config.jitter

    return Math.max(0, avgRtt * 0.1 + jitterAmount)
  }

  // ============== Network Simulation ==============

  private shouldDropPacket(): boolean {
    const lossProbability = this.config.packetLoss / 100
    return Math.random() < lossProbability
  }

  private simulateNetworkDelay(): Promise<void> {
    const baseDelay = this.config.networkDelay
    const jitterAmount = (Math.random() - 0.5) * this.config.jitter * 2
    const totalDelay = Math.max(0, baseDelay + jitterAmount)

    return new Promise(resolve => setTimeout(resolve, totalDelay))
  }

  // ============== Packet Creation & Processing ==============

  private createPacket(
    data: string,
    ack: number | null = null,
    flags = { syn: false, ack: false, fin: false, rst: false, encrypted: false }
  ): TransportPacket {
    const size = this.normalizePacketSize(data.length + 32)
    
    let encryptedData = data
    let iv: string | undefined
    let authTag: string | undefined

    if (this.config.encryptionEnabled) {
      const result = cryptoManager.encrypt(data)
      encryptedData = result.encrypted
      iv = result.iv
      authTag = result.authTag
      flags.encrypted = true
      this.stats.bytesEncrypted += data.length
    }

    return {
      sequence: Math.floor(Math.random() * 1000000),
      ack,
      data: encryptedData,
      timestamp: Date.now(),
      flags,
      size,
      iv,
      authTag
    }
  }

  // ============== Send/Receive Logic ==============

  async sendMessage(socketId: string, message: string, callback?: () => void) {
    const state = this.getConnection(socketId)
    if (!state || !state.authenticated) {
      console.log('Connection not authenticated:', socketId)
      return
    }

    state.lastActivity = Date.now()
    const chunkSize = this.config.stealthMode ? 512 : 1024
    const chunks = this.chunkMessage(message, chunkSize)

    for (const chunk of chunks) {
      const packet = this.createPacket(chunk, null, { 
        syn: false, 
        ack: true, 
        fin: false, 
        rst: false,
        encrypted: this.config.encryptionEnabled
      })
      await this.sendPacket(socketId, packet)

      state.unackedPackets.set(packet.sequence, {
        packet,
        sendTime: Date.now()
      })
      state.bytesInFlight += packet.size
      state.sendSequence++

      if (state.unackedPackets.size >= state.congestionWindow) {
        await this.waitForAck(socketId)
      }

      const adaptiveDelay = this.calculateAdaptiveDelay()
      if (adaptiveDelay > 0) {
        await new Promise(resolve => setTimeout(resolve, adaptiveDelay))
      }
    }

    if (callback) callback()
  }

  private chunkMessage(message: string, chunkSize: number): string[] {
    const chunks: string[] = []
    for (let i = 0; i < message.length; i += chunkSize) {
      chunks.push(message.slice(i, i + chunkSize))
    }
    return chunks
  }

  private async waitForAck(socketId: string): Promise<void> {
    const state = this.getConnection(socketId)
    if (!state) return

    return new Promise(resolve => {
      const checkAck = setInterval(() => {
        if (state.unackedPackets.size < state.congestionWindow) {
          clearInterval(checkAck)
          resolve()
        }
      }, 50)
    })
  }

  async sendPacket(socketId: string, packet: TransportPacket, isRetransmission = false) {
    const socket = this.io.sockets.sockets.get(socketId)
    if (!socket) return

    if (this.shouldFirewallInspect()) {
      await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100))
      console.log(`⚠️  Packet ${packet.sequence} inspected by firewall`)
    }

    const firewallResult = this.shouldFirewallBlock(packet)
    if (firewallResult.blocked) {
      this.stats.packetsLost++
      this.packetLog.push({
        id: Date.now().toString(),
        type: 'lost',
        sequence: packet.sequence,
        ack: packet.ack,
        size: packet.size,
        timestamp: Date.now(),
        stealth: this.config.stealthMode,
        encrypted: packet.flags.encrypted,
        region: this.config.region
      })
      console.log(`🚫 Packet ${packet.sequence} blocked by firewall: ${firewallResult.reason}`)
      return
    }

    if (this.shouldDropPacket() && !isRetransmission) {
      this.stats.packetsLost++
      this.packetLog.push({
        id: Date.now().toString(),
        type: 'lost',
        sequence: packet.sequence,
        ack: packet.ack,
        size: packet.size,
        timestamp: Date.now(),
        stealth: this.config.stealthMode,
        encrypted: packet.flags.encrypted,
        region: this.config.region
      })
      console.log(`Packet ${packet.sequence} dropped (simulated loss)`)
      return
    }

    await this.simulateNetworkDelay()

    socket.emit('packet', packet)
    this.stats.packetsSent++
    this.bytesTransferred += packet.size

    this.packetLog.push({
      id: Date.now().toString(),
      type: isRetransmission ? 'retransmitted' : 'sent',
      sequence: packet.sequence,
      ack: packet.ack,
      size: packet.size,
      timestamp: Date.now(),
      stealth: this.config.stealthMode,
      encrypted: packet.flags.encrypted,
      region: this.config.region
    })

    if (isRetransmission) {
      this.stats.retransmissions++
      console.log(`Packet ${packet.sequence} retransmitted`)
    } else {
      console.log(`Packet ${packet.sequence} sent (${packet.size} bytes, encrypted: ${packet.flags.encrypted})`)
    }
  }

  async receivePacket(socketId: string, packet: TransportPacket) {
    const state = this.getConnection(socketId)
    if (!state) return

    state.lastActivity = Date.now()

    this.stats.packetsReceived++
    this.packetLog.push({
      id: Date.now().toString(),
      type: 'received',
      sequence: packet.sequence,
      ack: packet.ack,
      size: packet.size,
      timestamp: Date.now(),
      stealth: this.config.stealthMode,
      encrypted: packet.flags.encrypted,
      region: this.config.region
    })

    if (packet.ack !== null) {
      const acked = state.unackedPackets.get(packet.ack)
      if (acked) {
        const rtt = Date.now() - acked.sendTime
        state.rttHistory.push(rtt)
        if (state.rttHistory.length > 20) {
          state.rttHistory.shift()
        }

        const avgRtt = state.rttHistory.reduce((a, b) => a + b, 0) / state.rttHistory.length
        this.stats.currentRTT = rtt
        this.stats.avgRTT = avgRtt

        state.unackedPackets.delete(packet.ack)
        state.bytesInFlight -= acked.packet.size
        state.lastAck = Math.max(state.lastAck, packet.ack)

        if (state.congestionWindow < state.ssthresh) {
          state.congestionWindow *= 2
        } else {
          state.congestionWindow += 1
        }

        console.log(`ACK ${packet.ack} received, RTT: ${rtt}ms, CWND: ${state.congestionWindow}`)
      }
    }

    const ackPacket = this.createPacket('', packet.sequence, { 
      ack: true, 
      syn: false, 
      fin: false, 
      rst: false,
      encrypted: this.config.encryptionEnabled
    })
    await this.sendPacket(socketId, ackPacket)
  }

  // ============== Retransmission Timer ==============

  startRetransmissionTimer(socketId: string) {
    const state = this.getConnection(socketId)
    if (!state) return

    setInterval(async () => {
      if (state.unackedPackets.size === 0) return

      const timeout = (this.stats.avgRTT * 2) + (this.config.jitter) || 1000
      const now = Date.now()

      for (const [seq, { packet, sendTime }] of state.unackedPackets) {
        if (now - sendTime > timeout) {
          console.log(`Timeout for packet ${seq}, retransmitting...`)
          
          state.ssthresh = Math.max(state.congestionWindow / 2, 2)
          state.congestionWindow = 1

          await this.sendPacket(socketId, packet, true)
        }
      }
    }, 100)
  }

  // ============== Keep-Alive ==============

  startKeepAlive(socketId: string) {
    setInterval(() => {
      const state = this.getConnection(socketId)
      if (!state) return

      const idleTime = Date.now() - state.lastActivity
      if (idleTime > this.config.keepAliveInterval) {
        const keepAlivePacket = this.createPacket('KEEPALIVE', null, {
          syn: false,
          ack: false,
          fin: false,
          rst: false,
          encrypted: false
        })
        
        const socket = this.io.sockets.sockets.get(socketId)
        if (socket) {
          socket.emit('keepalive', keepAlivePacket)
        }
      }
    }, this.config.keepAliveInterval / 2)
  }

  // ============== Quiet Mode ==============

  enableQuietMode(socketId: string) {
    const state = this.getConnection(socketId)
    if (!state) return

    state.congestionWindow = 1
    console.log('Quiet mode enabled - reducing transmission rate')
  }

  disableQuietMode(socketId: string) {
    const state = this.getConnection(socketId)
    if (!state) return

    state.congestionWindow = 10
    console.log('Quiet mode disabled - resuming normal transmission rate')
  }
}

// ============== Server Setup ==============

const app = express()
app.use(express.json())

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'resilient-transport' })
})

// Status endpoint
app.get('/status', (req, res) => {
  res.json({
    status: 'running',
    service: 'resilient-transport',
    version: '2.0.0',
    features: {
      encryption: true,
      authentication: true,
      geoFirewall: true,
      stealthMode: true,
      adaptiveTiming: true
    }
  })
})

const httpServer = createServer(app)
const io = new Server(httpServer, {
  path: '/',
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  },
  pingTimeout: 60000,
  pingInterval: 25000,
})

const transport = new ResilientTransport(io)

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`)

  transport.createConnection(socket.id)
  transport.startRetransmissionTimer(socket.id)
  transport.startKeepAlive(socket.id)

  socket.emit('stats', { stats: transport.getStats() })
  socket.emit('regions', { regions: transport.getAllRegions() })
  
  // Send auth challenge
  const challenge = cryptoManager.generateAuthToken()
  socket.emit('auth-challenge', { challenge, required: true })

  socket.on('auth', (data: { token: string }) => {
    const authenticated = transport.authenticateConnection(socket.id, data.token)
    socket.emit('auth-response', { authenticated })
    
    if (authenticated) {
      socket.emit('stats', { stats: transport.getStats() })
    }
  })

  socket.on('message', async (data) => {
    const state = transport.getConnection(socket.id)
    if (!state || !state.authenticated) {
      socket.emit('error', { message: 'Not authenticated' })
      return
    }

    console.log('Received message from client:', data.content?.substring(0, 50))

    if (data.config) {
      transport.updateConfig(data.config)
    }

    await transport.sendMessage(socket.id, data.content)

    socket.emit('stats', { stats: transport.getStats() })

    const log = transport.getPacketLog()
    log.forEach(entry => {
      socket.emit('packet', entry)
    })

    socket.emit('message', {
      type: 'message',
      message: `Echo: ${data.content?.substring(0, 100)}`
    })
  })

  socket.on('config', (data) => {
    const state = transport.getConnection(socket.id)
    if (!state || !state.authenticated) {
      socket.emit('error', { message: 'Not authenticated' })
      return
    }

    console.log('Config update:', data.config)
    transport.updateConfig(data.config)
    socket.emit('stats', { stats: transport.getStats() })
  })

  socket.on('region', (data: { region: string }) => {
    const state = transport.getConnection(socket.id)
    if (!state || !state.authenticated) {
      socket.emit('error', { message: 'Not authenticated' })
      return
    }

    console.log('Region preset selected:', data.region)
    transport.applyRegionPreset(data.region)
    socket.emit('stats', { stats: transport.getStats() })
  })

  socket.on('packet', async (packet: any) => {
    await transport.receivePacket(socket.id, packet)
    socket.emit('stats', { stats: transport.getStats() })
  })

  socket.on('get-stats', () => {
    socket.emit('stats', { stats: transport.getStats() })
  })

  socket.on('quiet-mode', (enabled: boolean) => {
    const state = transport.getConnection(socket.id)
    if (!state || !state.authenticated) {
      socket.emit('error', { message: 'Not authenticated' })
      return
    }

    if (enabled) {
      transport.enableQuietMode(socket.id)
    } else {
      transport.disableQuietMode(socket.id)
    }
    socket.emit('stats', { stats: transport.getStats() })
  })

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`)
    transport.removeConnection(socket.id)
  })

  socket.on('error', (error) => {
    console.error(`Socket error (${socket.id}):`, error)
  })
})

// Periodic stats broadcast and cleanup
setInterval(() => {
  const stats = transport.getStats()
  io.emit('stats', { stats })
}, 1000)

// Cleanup idle connections every 60 seconds
setInterval(() => {
  const now = Date.now()
  io.sockets.sockets.forEach((socket, id) => {
    const state = transport.getConnection(id)
    if (state && (now - state.lastActivity) > 300000) { // 5 minutes idle
      console.log(`Disconnecting idle connection: ${id}`)
      socket.disconnect()
    }
  })
}, 60000)

const PORT = 3003
httpServer.listen(PORT, () => {
  console.log(`╔════════════════════════════════════════════════════════╗`)
  console.log(`║   Resilient Transport Protocol Service              ║`)
  console.log(`║   Production Edition • Port ${PORT}                       ║`)
  console.log(`╚════════════════════════════════════════════════════════╝`)
  console.log('')
  console.log('Security Features:')
  console.log('  • AES-256-GCM encryption')
  console.log('  • Token-based authentication')
  console.log('  • Keep-alive heartbeats')
  console.log('  • Connection lifecycle management')
  console.log('')
  console.log('Protocol Features:')
  console.log('  • TCP-like reliability (seq numbers, ACKs, retransmits)')
  console.log('  • Adaptive timeout management')
  console.log('  • Traffic normalization (stealth mode)')
  console.log('  • Congestion control')
  console.log('  • Network condition simulation')
  console.log('  • Geo-firewall simulation')
  console.log('  • Regional presets with encryption requirements')
  console.log('')
  console.log('⚠️  IMPORTANT:')
  console.log('  - Set custom ENCRYPTION_KEY environment variable')
  console.log('  - Set custom AUTH_TOKEN environment variable')
  console.log('  - Review security settings before production deployment')
  console.log('')
})

// Graceful shutdown
const gracefulShutdown = (signal: string) => {
  console.log(`Received ${signal}, shutting down gracefully...`)
  
  // Send shutdown signal to all clients
  io.emit('shutdown', { message: 'Server shutting down' })
  
  httpServer.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error)
  gracefulShutdown('UNCAUGHT_EXCEPTION')
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
})