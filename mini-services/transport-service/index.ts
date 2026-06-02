import { createServer } from 'http'
import { Server } from 'socket.io'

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
  }
  size: number
}

interface NetworkConfig {
  packetLoss: number      // 0-100%
  networkDelay: number    // ms
  jitter: number          // ms
  stealthMode: boolean
  adaptiveTiming: boolean
  region?: string         // Geographic region
  geoFirewallActive: boolean
  firewallInspection: boolean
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
}

// ============== Regional Presets ==============

const REGIONAL_PRESETS: Record<string, {
  packetLoss: number
  networkDelay: number
  jitter: number
  description: string
  firewallStrictness: 'low' | 'medium' | 'high'
}> = {
  'custom': {
    packetLoss: 5,
    networkDelay: 100,
    jitter: 20,
    description: 'Custom network conditions',
    firewallStrictness: 'medium'
  },
  'north-america': {
    packetLoss: 2,
    networkDelay: 50,
    jitter: 10,
    description: 'High-speed fiber networks (US/Canada)',
    firewallStrictness: 'medium'
  },
  'europe': {
    packetLoss: 3,
    networkDelay: 80,
    jitter: 15,
    description: 'Well-developed infrastructure (EU)',
    firewallStrictness: 'medium'
  },
  'asia-pacific': {
    packetLoss: 5,
    networkDelay: 150,
    jitter: 30,
    description: 'Variable quality (Australia, Japan, Singapore)',
    firewallStrictness: 'high'
  },
  'china': {
    packetLoss: 8,
    networkDelay: 200,
    jitter: 40,
    description: 'Great Firewall environment',
    firewallStrictness: 'high'
  },
  'russia': {
    packetLoss: 10,
    networkDelay: 180,
    jitter: 50,
    description: 'Sovereign internet restrictions',
    firewallStrictness: 'high'
  },
  'middle-east': {
    packetLoss: 7,
    networkDelay: 120,
    jitter: 35,
    description: 'Regional filtering and throttling',
    firewallStrictness: 'high'
  },
  'south-america': {
    packetLoss: 6,
    networkDelay: 140,
    jitter: 40,
    description: 'Developing infrastructure',
    firewallStrictness: 'medium'
  },
  'africa': {
    packetLoss: 12,
    networkDelay: 250,
    jitter: 60,
    description: 'Limited connectivity regions',
    firewallStrictness: 'low'
  },
  'iran': {
    packetLoss: 15,
    networkDelay: 300,
    jitter: 80,
    description: 'Strict internet filtering',
    firewallStrictness: 'high'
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
    firewallInspection: false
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
    currentRegion: 'custom'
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
    console.log('Config updated:', this.config)
  }

  getConfig(): NetworkConfig {
    return this.config
  }

  getStats(): ProtocolStats {
    // Calculate throughput
    const elapsed = (Date.now() - this.throughputStart) / 1000
    if (elapsed > 0) {
      this.stats.throughput = (this.bytesTransferred / 1024) / elapsed
    }

    return { ...this.stats }
  }

  getPacketLog() {
    return this.packetLog.slice(-100)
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
    
    // Auto-enable firewall for strict regions
    if (preset.firewallStrictness === 'high') {
      this.config.geoFirewallActive = true
      this.config.firewallInspection = true
    }

    this.stats.currentRegion = region
    console.log(`Applied region preset: ${region}`)
    console.log('  - Packet Loss:', preset.packetLoss + '%')
    console.log('  - Delay:', preset.networkDelay + 'ms')
    console.log('  - Jitter:', preset.jitter + 'ms')
    console.log('  - Firewall:', preset.firewallStrictness)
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

    // Stealth mode bypass chance
    if (this.config.stealthMode) {
      const bypassChance = preset.firewallStrictness === 'high' ? 0.3 : 0.6
      if (Math.random() < bypassChance) {
        this.stats.bypassedBlocks++
        return { blocked: false }
      }
    }

    // Check for suspicious patterns
    const blockProbability = preset.firewallStrictness === 'high' ? 0.15 : 
                             preset.firewallStrictness === 'medium' ? 0.05 : 0.01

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

    const inspectProbability = preset.firewallStrictness === 'high' ? 0.3 : 
                                preset.firewallStrictness === 'medium' ? 0.1 : 0.02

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
      congestionWindow: 10,    // Initial window size
      ssthresh: 100,           // Slow start threshold
      bytesInFlight: 0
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

    // Normalize to common sizes that look like regular traffic
    const commonSizes = [64, 128, 256, 512, 1024, 1448, 1500]
    
    // Find closest common size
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

    // Add delay based on RTT to mimic user activity patterns
    const avgRtt = state.rttHistory.reduce((a, b) => a + b, 0) / state.rttHistory.length
    const jitterAmount = (Math.random() - 0.5) * this.config.jitter

    // Adaptive delay: add random variation to look natural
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
    flags = { syn: false, ack: false, fin: false, rst: false }
  ): TransportPacket {
    const size = this.normalizePacketSize(data.length + 32) // 32 bytes overhead
    return {
      sequence: Math.floor(Math.random() * 1000000),
      ack,
      data,
      timestamp: Date.now(),
      flags,
      size
    }
  }

  // ============== Send/Receive Logic ==============

  async sendMessage(socketId: string, message: string, callback?: () => void) {
    const state = this.getConnection(socketId)
    if (!state) {
      console.log('No connection found for socket:', socketId)
      return
    }

    // Split message into chunks if needed
    const chunkSize = this.config.stealthMode ? 512 : 1024
    const chunks = this.chunkMessage(message, chunkSize)

    for (const chunk of chunks) {
      const packet = this.createPacket(chunk, null, { ack: true })
      await this.sendPacket(socketId, packet)

      // Track unacked packet
      state.unackedPackets.set(packet.sequence, {
        packet,
        sendTime: Date.now()
      })
      state.bytesInFlight += packet.size
      state.sendSequence++

      // Flow control
      if (state.unackedPackets.size >= state.congestionWindow) {
        await this.waitForAck(socketId)
      }

      // Adaptive timing delay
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

    // Check for firewall inspection
    if (this.shouldFirewallInspect()) {
      // Add delay for inspection
      await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100))
      console.log(`⚠️  Packet ${packet.sequence} inspected by firewall`)
    }

    // Check for geo-firewall blocking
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
        stealth: this.config.stealthMode
      })
      console.log(`🚫 Packet ${packet.sequence} blocked by firewall: ${firewallResult.reason}`)
      return
    }

    // Simulate packet loss
    if (this.shouldDropPacket() && !isRetransmission) {
      this.stats.packetsLost++
      this.packetLog.push({
        id: Date.now().toString(),
        type: 'lost',
        sequence: packet.sequence,
        ack: packet.ack,
        size: packet.size,
        timestamp: Date.now(),
        stealth: this.config.stealthMode
      })
      console.log(`Packet ${packet.sequence} dropped (simulated loss)`)
      return
    }

    // Simulate network delay
    await this.simulateNetworkDelay()

    // Send packet
    socket.emit('packet', packet)
    this.stats.packetsSent++
    this.bytesTransferred += packet.size

    // Log packet
    this.packetLog.push({
      id: Date.now().toString(),
      type: isRetransmission ? 'retransmitted' : 'sent',
      sequence: packet.sequence,
      ack: packet.ack,
      size: packet.size,
      timestamp: Date.now(),
      stealth: this.config.stealthMode
    })

    if (isRetransmission) {
      this.stats.retransmissions++
      console.log(`Packet ${packet.sequence} retransmitted`)
    } else {
      console.log(`Packet ${packet.sequence} sent (${packet.size} bytes)`)
    }
  }

  async receivePacket(socketId: string, packet: TransportPacket) {
    const state = this.getConnection(socketId)
    if (!state) return

    this.stats.packetsReceived++
    this.packetLog.push({
      id: Date.now().toString(),
      type: 'received',
      sequence: packet.sequence,
      ack: packet.ack,
      size: packet.size,
      timestamp: Date.now(),
      stealth: this.config.stealthMode
    })

    // Process ACK
    if (packet.ack !== null) {
      const acked = state.unackedPackets.get(packet.ack)
      if (acked) {
        // Calculate RTT
        const rtt = Date.now() - acked.sendTime
        state.rttHistory.push(rtt)
        if (state.rttHistory.length > 20) {
          state.rttHistory.shift()
        }

        // Update RTT stats
        const avgRtt = state.rttHistory.reduce((a, b) => a + b, 0) / state.rttHistory.length
        this.stats.currentRTT = rtt
        this.stats.avgRTT = avgRtt

        // Remove acked packet
        state.unackedPackets.delete(packet.ack)
        state.bytesInFlight -= acked.packet.size
        state.lastAck = Math.max(state.lastAck, packet.ack)

        // Congestion control (simplified TCP Reno)
        if (state.congestionWindow < state.ssthresh) {
          state.congestionWindow *= 2 // Slow start
        } else {
          state.congestionWindow += 1 // Congestion avoidance
        }

        console.log(`ACK ${packet.ack} received, RTT: ${rtt}ms, CWND: ${state.congestionWindow}`)
      }
    }

    // Send ACK back
    const ackPacket = this.createPacket('', packet.sequence, { ack: true })
    await this.sendPacket(socketId, ackPacket)
  }

  // ============== Retransmission Timer ==============

  startRetransmissionTimer(socketId: string) {
    const state = this.getConnection(socketId)
    if (!state) return

    setInterval(async () => {
      if (state.unackedPackets.size === 0) return

      // Calculate timeout based on RTT
      const timeout = (this.stats.avgRTT * 2) + (this.config.jitter) || 1000
      const now = Date.now()

      for (const [seq, { packet, sendTime }] of state.unackedPackets) {
        if (now - sendTime > timeout) {
          // Retransmit
          console.log(`Timeout for packet ${seq}, retransmitting...`)
          
          // Reduce congestion window (congestion detected)
          state.ssthresh = Math.max(state.congestionWindow / 2, 2)
          state.congestionWindow = 1

          await this.sendPacket(socketId, packet, true)
        }
      }
    }, 100)
  }

  // ============== Quiet Mode (Be Quiet When Needed) ==============

  enableQuietMode(socketId: string) {
    const state = this.getConnection(socketId)
    if (!state) return

    // Reduce activity to minimize detection
    state.congestionWindow = 1
    console.log('Quiet mode enabled - reducing transmission rate')
  }

  disableQuietMode(socketId: string) {
    const state = this.getConnection(socketId)
    if (!state) return

    // Resume normal activity
    state.congestionWindow = 10
    console.log('Quiet mode disabled - resuming normal transmission rate')
  }
}

// ============== Server Setup ==============

const httpServer = createServer()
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

  // Initialize connection state
  transport.createConnection(socket.id)

  // Start retransmission timer
  transport.startRetransmissionTimer(socket.id)

  // Send initial stats and regions
  socket.emit('stats', { stats: transport.getStats() })
  socket.emit('regions', { regions: transport.getAllRegions() })

  // Handle message from client
  socket.on('message', async (data) => {
    console.log('Received message from client:', data.content)

    // Update config if provided
    if (data.config) {
      transport.updateConfig(data.config)
    }

    // Send message through transport
    await transport.sendMessage(socket.id, data.content)

    // Send updated stats
    socket.emit('stats', { stats: transport.getStats() })

    // Send packet log
    const log = transport.getPacketLog()
    log.forEach(entry => {
      socket.emit('packet', entry)
    })

    // Echo message back
    socket.emit('message', {
      type: 'message',
      message: `Echo: ${data.content}`
    })
  })

  // Handle config updates
  socket.on('config', (data) => {
    console.log('Config update:', data.config)
    transport.updateConfig(data.config)
    socket.emit('stats', { stats: transport.getStats() })
  })

  // Handle region preset selection
  socket.on('region', (data: { region: string }) => {
    console.log('Region preset selected:', data.region)
    transport.applyRegionPreset(data.region)
    socket.emit('stats', { stats: transport.getStats() })
  })

  // Handle packet from client
  socket.on('packet', async (packet: TransportPacket) => {
    await transport.receivePacket(socket.id, packet)
    socket.emit('stats', { stats: transport.getStats() })
  })

  // Request stats
  socket.on('get-stats', () => {
    socket.emit('stats', { stats: transport.getStats() })
  })

  // Quiet mode toggle
  socket.on('quiet-mode', (enabled: boolean) => {
    if (enabled) {
      transport.enableQuietMode(socket.id)
    } else {
      transport.disableQuietMode(socket.id)
    }
    socket.emit('stats', { stats: transport.getStats() })
  })

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`)
    transport.removeConnection(socket.id)
  })

  socket.on('error', (error) => {
    console.error(`Socket error (${socket.id}):`, error)
  })
})

// Periodic stats broadcast
setInterval(() => {
  const stats = transport.getStats()
  io.emit('stats', { stats })
}, 1000)

const PORT = 3003
httpServer.listen(PORT, () => {
  console.log(`╔════════════════════════════════════════════════════════╗`)
  console.log(`║   Resilient Transport Protocol Service              ║`)
  console.log(`║   Running on port ${PORT}                               ║`)
  console.log(`╚════════════════════════════════════════════════════════╝`)
  console.log('')
  console.log('Features:')
  console.log('  • TCP-like reliability (seq numbers, ACKs, retransmits)')
  console.log('  • Adaptive timeout management')
  console.log('  • Traffic normalization (stealth mode)')
  console.log('  • Congestion control')
  console.log('  • Network condition simulation')
  console.log('  • Quiet mode for low-profile operation')
  console.log('')
})

// Graceful shutdown
const gracefulShutdown = (signal: string) => {
  console.log(`Received ${signal}, shutting down...`)
  httpServer.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))