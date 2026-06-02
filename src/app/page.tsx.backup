'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { RealTimeChart } from '@/components/real-time-chart'
import {
  Activity,
  Signal,
  Shield,
  Zap,
  Timer,
  ArrowRightLeft,
  Send,
  Wifi,
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Settings,
  BarChart3,
  Network,
  Globe,
  Ban,
  Search
} from 'lucide-react'

interface PacketLog {
  id: string
  type: 'sent' | 'received' | 'retransmitted' | 'lost'
  sequence: number
  ack: number | null
  size: number
  timestamp: number
  stealth: boolean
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
  authenticated?: boolean
}

interface Region {
  id: string
  packetLoss: number
  networkDelay: number
  jitter: number
  description: string
  firewallStrictness: 'low' | 'medium' | 'high'
}

interface StatsHistoryPoint {
  timestamp: number
  rtt: number
  throughput: number
}

export default function Home() {
  const [connected, setConnected] = useState(false)
  const [message, setMessage] = useState('')
  const [packetLogs, setPacketLogs] = useState<PacketLog[]>([])
  const [stats, setStats] = useState<ProtocolStats>({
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
    bytesEncrypted: 0,
    authenticated: false
  })
  
  // Track history for charts (keep last 60 points)
  const [statsHistory, setStatsHistory] = useState<StatsHistoryPoint[]>([])
  const [regions, setRegions] = useState<Region[]>([])
  const [selectedRegion, setSelectedRegion] = useState('custom')

  // Network simulation controls
  const [packetLoss, setPacketLoss] = useState([5])
  const [networkDelay, setNetworkDelay] = useState([100])
  const [jitter, setJitter] = useState([20])
  const [stealthMode, setStealthMode] = useState(false)
  const [adaptiveTiming, setAdaptiveTiming] = useState(false)

  const socketRef = useRef<WebSocket | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to latest logs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [packetLogs])

  const connectToTransport = () => {
    try {
      socketRef.current = new WebSocket('/?XTransformPort=3003')

      socketRef.current.onopen = () => {
        addPacketLog({
          id: Date.now().toString(),
          type: 'sent',
          sequence: 0,
          ack: null,
          size: 32,
          timestamp: Date.now(),
          stealth: false
        })
      }

      socketRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          
          if (data.type === 'stats') {
            setStats(prev => ({ ...prev, ...data.stats }))
            
            // Update sliders when region preset changes
            if (data.stats.currentRegion && data.stats.currentRegion !== selectedRegion) {
              setSelectedRegion(data.stats.currentRegion)
              const region = regions.find(r => r.id === data.stats.currentRegion)
              if (region) {
                setPacketLoss([region.packetLoss])
                setNetworkDelay([region.networkDelay])
                setJitter([region.jitter])
              }
            }
            
            // Update history for charts
            setStatsHistory(prev => {
              const newHistory = [...prev, {
                timestamp: Date.now(),
                rtt: data.stats.currentRTT,
                throughput: data.stats.throughput
              }]
              return newHistory.slice(-60)
            })
          } else if (data.type === 'packet') {
            addPacketLog(data.packet)
          } else if (data.type === 'message') {
            console.log('Received message:', data.message)
          } else if (data.type === 'regions') {
            setRegions(data.regions)
          } else if (data.challenge) {
            // Handle auth challenge
            const token = 'default-auth-token-change-in-production'
            socketRef.current?.send(JSON.stringify({
              type: 'auth',
              token
            }))
          } else if (data.type === 'auth-response') {
            if (data.authenticated) {
              setConnected(true)
              setStats(prev => ({ ...prev, authenticated: true }))
              console.log('✓ Authenticated successfully')
            } else {
              console.error('✗ Authentication failed')
              disconnect()
            }
          } else if (data.type === 'error') {
            console.error('Server error:', data.message)
          }
        } catch (e) {
          console.error('Failed to parse WebSocket message:', e)
        }
      }

      socketRef.current.onclose = () => {
        setConnected(false)
        setStats(prev => ({ ...prev, authenticated: false }))
      }

      socketRef.current.onerror = (error) => {
        console.error('WebSocket error:', error)
      }
    } catch (error) {
      console.error('Connection error:', error)
    }
  }

  const disconnect = () => {
    if (socketRef.current) {
      socketRef.current.close()
      socketRef.current = null
    }
    setConnected(false)
  }

  const selectRegion = (regionId: string) => {
    if (!socketRef.current) return
    setSelectedRegion(regionId)
    socketRef.current.send(JSON.stringify({
      type: 'region',
      region: regionId
    }))
  }

  const addPacketLog = (log: PacketLog) => {
    setPacketLogs(prev => [...prev, log].slice(-100))
  }

  const sendMessage = () => {
    if (!message.trim() || !socketRef.current) return

    socketRef.current.send(JSON.stringify({
      type: 'message',
      content: message,
      config: {
        packetLoss: packetLoss[0],
        networkDelay: networkDelay[0],
        jitter: jitter[0],
        stealthMode,
        adaptiveTiming
      }
    }))

    setMessage('')
  }

  const updateNetworkConfig = () => {
    if (!socketRef.current) return

    socketRef.current.send(JSON.stringify({
      type: 'config',
      config: {
        packetLoss: packetLoss[0],
        networkDelay: networkDelay[0],
        jitter: jitter[0],
        stealthMode,
        adaptiveTiming
      }
    }))
  }

  // Update config when controls change
  useEffect(() => {
    if (connected) {
      updateNetworkConfig()
    }
  }, [packetLoss, networkDelay, jitter, stealthMode, adaptiveTiming, connected])

  const getPacketColor = (type: PacketLog['type']) => {
    switch (type) {
      case 'sent': return 'text-blue-500'
      case 'received': return 'text-green-500'
      case 'retransmitted': return 'text-yellow-500'
      case 'lost': return 'text-red-500'
    }
  }

  const getPacketIcon = (type: PacketLog['type']) => {
    switch (type) {
      case 'sent': return <Send className="w-3 h-3" />
      case 'received': return <CheckCircle2 className="w-3 h-3" />
      case 'retransmitted': return <ArrowRightLeft className="w-3 h-3" />
      case 'lost': return <AlertTriangle className="w-3 h-3" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg">
                <Network className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                  Resilient Transport Protocol
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Production-grade resilient communication with security features
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
                connected 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
              }`}>
                <Wifi className={`w-4 h-4 ${connected ? 'animate-pulse' : ''}`} />
                {connected ? 'Connected' : 'Disconnected'}
              </div>
              {!connected ? (
                <Button onClick={connectToTransport} className="gap-2">
                  <Signal className="w-4 h-4" />
                  Connect
                </Button>
              ) : (
                <Button onClick={disconnect} variant="outline" className="gap-2">
                  <Signal className="w-4 h-4" />
                  Disconnect
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Controls */}
          <div className="space-y-6">
            {/* Network Simulation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Settings className="w-5 h-5" />
                  Network Simulation
                </CardTitle>
                <CardDescription>
                  Simulate challenging network conditions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Packet Loss</label>
                    <Badge variant="outline">{packetLoss[0]}%</Badge>
                  </div>
                  <Slider
                    value={packetLoss}
                    onValueChange={setPacketLoss}
                    max={50}
                    step={1}
                    disabled={!connected}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Network Delay</label>
                    <Badge variant="outline">{networkDelay[0]}ms</Badge>
                  </div>
                  <Slider
                    value={networkDelay}
                    onValueChange={setNetworkDelay}
                    max={1000}
                    step={10}
                    disabled={!connected}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Jitter</label>
                    <Badge variant="outline">{jitter[0]}ms</Badge>
                  </div>
                  <Slider
                    value={jitter}
                    onValueChange={setJitter}
                    max={200}
                    step={5}
                    disabled={!connected}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Protocol Features */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Shield className="w-5 h-5" />
                  Protocol Features
                </CardTitle>
                <CardDescription>
                  Adaptive and stealth capabilities
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg">
                      <EyeOff className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Stealth Mode</p>
                      <p className="text-xs text-slate-500">Normalize traffic patterns</p>
                    </div>
                  </div>
                  <Switch
                    checked={stealthMode}
                    onCheckedChange={setStealthMode}
                    disabled={!connected}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                      <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Adaptive Timing</p>
                      <p className="text-xs text-slate-500">Adjust to network conditions</p>
                    </div>
                  </div>
                  <Switch
                    checked={adaptiveTiming}
                    onCheckedChange={setAdaptiveTiming}
                    disabled={!connected}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Geo-Firewall Simulation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Globe className="w-5 h-5" />
                  Geolocation Presets
                </CardTitle>
                <CardDescription>
                  Simulate regional network conditions & firewalls
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <ScrollArea className="h-48 pr-2">
                  <div className="space-y-2">
                    {regions.map((region) => (
                      <button
                        key={region.id}
                        onClick={() => selectRegion(region.id)}
                        disabled={!connected}
                        className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                          selectedRegion === region.id
                            ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                        } ${!connected ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <div className="flex items-start justify-between mb-1">
                          <span className="text-sm font-medium capitalize">
                            {region.id.replace('-', ' ')}
                          </span>
                          <Badge 
                            variant={
                              region.firewallStrictness === 'high' ? 'destructive' :
                              region.firewallStrictness === 'medium' ? 'default' : 'secondary'
                            }
                            className="text-xs"
                          >
                            {region.firewallStrictness}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                          {region.description}
                        </p>
                        <div className="flex gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <span>Loss: {region.packetLoss}%</span>
                          <span>Delay: {region.networkDelay}ms</span>
                          <span>Jitter: {region.jitter}ms</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Send Message */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Send className="w-5 h-5" />
                  Send Message
                </CardTitle>
                <CardDescription>
                  Test the transport protocol
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Enter message to send..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={!connected}
                  rows={3}
                />
                <Button 
                  onClick={sendMessage} 
                  className="w-full gap-2"
                  disabled={!connected || !message.trim()}
                >
                  <Send className="w-4 h-4" />
                  Send via Transport
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Middle Column - Statistics & Charts */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BarChart3 className="w-5 h-5" />
                  Protocol Statistics
                </CardTitle>
                <CardDescription>
                  Real-time performance metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="overview">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="advanced">Advanced</TabsTrigger>
                    <TabsTrigger value="history">History</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Send className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          <span className="text-sm text-slate-600 dark:text-slate-400">Packets Sent</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                          {stats.packetsSent}
                        </p>
                      </div>

                      <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                          <span className="text-sm text-slate-600 dark:text-slate-400">Received</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                          {stats.packetsReceived}
                        </p>
                      </div>

                      <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
                          <span className="text-sm text-slate-600 dark:text-slate-400">Lost</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                          {stats.packetsLost}
                        </p>
                      </div>

                      <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <ArrowRightLeft className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                          <span className="text-sm text-slate-600 dark:text-slate-400">Retransmits</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                          {stats.retransmissions}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 bg-violet-50 dark:bg-violet-900/20 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Activity className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                          <span className="text-sm text-slate-600 dark:text-slate-400">Throughput</span>
                        </div>
                        <Badge variant="secondary">
                          {stats.throughput.toFixed(2)} KB/s
                        </Badge>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                        <div 
                          className="bg-violet-600 dark:bg-violet-400 h-2 rounded-full transition-all"
                          style={{ width: `${Math.min(stats.throughput * 5, 100)}%` }}
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="advanced" className="space-y-4 mt-4">
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Timer className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-sm text-slate-600 dark:text-slate-400">Current RTT</span>
                      </div>
                      <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                        {stats.currentRTT.toFixed(0)} ms
                      </p>
                    </div>

                    <div className="p-4 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Activity className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                        <span className="text-sm text-slate-600 dark:text-slate-400">Average RTT</span>
                      </div>
                      <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                        {stats.avgRTT.toFixed(0)} ms
                      </p>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600 dark:text-slate-400">Packet Loss Rate</span>
                        <span className="font-medium">
                          {stats.packetsSent > 0 
                            ? ((stats.packetsLost / stats.packetsSent) * 100).toFixed(1)
                            : '0.0'}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600 dark:text-slate-400">Retransmission Rate</span>
                        <span className="font-medium">
                          {stats.packetsSent > 0 
                            ? ((stats.retransmissions / stats.packetsSent) * 100).toFixed(1)
                            : '0.0'}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600 dark:text-slate-400">Delivery Rate</span>
                        <span className="font-medium">
                          {stats.packetsSent > 0 
                            ? ((stats.packetsReceived / stats.packetsSent) * 100).toFixed(1)
                            : '0.0'}%
                        </span>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="history" className="space-y-4 mt-4">
                    <div className="space-y-4">
                      <RealTimeChart
                        data={statsHistory}
                        metric="rtt"
                        title="Round Trip Time (RTT)"
                        color="rgb(16, 185, 129)"
                        unit="ms"
                        maxVal={1000}
                      />
                      <RealTimeChart
                        data={statsHistory}
                        metric="throughput"
                        title="Network Throughput"
                        color="rgb(139, 92, 246)"
                        unit="KB/s"
                        maxVal={100}
                      />
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Protocol Status & Firewall */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Shield className="w-5 h-5" />
                  Protocol Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <span className="text-sm font-medium">Current Region</span>
                  <Badge variant="outline" className="capitalize">
                    {stats.currentRegion?.replace('-', ' ') || 'custom'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <span className="text-sm font-medium">Stealth Mode</span>
                  <Badge variant={stats.stealthMode ? "default" : "secondary"}>
                    {stats.stealthMode ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <span className="text-sm font-medium">Adaptive Timing</span>
                  <Badge variant={stats.adaptiveTiming ? "default" : "secondary"}>
                    {stats.adaptiveTiming ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <span className="text-sm font-medium">Connection State</span>
                  <Badge variant={connected ? "default" : "secondary"}>
                    {connected ? 'Established' : 'Closed'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-sm font-medium">Encryption</span>
                  </div>
                  <Badge variant={stats.encryptionEnabled ? "default" : "secondary"}>
                    {stats.encryptionEnabled ? 'AES-256-GCM' : 'Disabled'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-sm font-medium">Authentication</span>
                  </div>
                  <Badge variant={stats.authenticated ? "default" : "destructive"}>
                    {stats.authenticated ? 'Verified' : 'Not Authenticated'}
                  </Badge>
                </div>
                <Separator />
                <div className="flex items-center justify-between p-3 bg-violet-50 dark:bg-violet-900/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                    <span className="text-sm font-medium">Bytes Encrypted</span>
                  </div>
                  <Badge variant="secondary">
                    {(stats.bytesEncrypted / 1024).toFixed(1)} KB
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Wifi className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-medium">Active Connections</span>
                  </div>
                  <Badge variant="outline">
                    {stats.activeConnections}
                  </Badge>
                </div>
                <Separator />
                <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Ban className="w-4 h-4 text-red-600 dark:text-red-400" />
                    <span className="text-sm font-medium">Firewall Blocks</span>
                  </div>
                  <Badge variant="destructive">
                    {stats.firewallBlocks}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                    <span className="text-sm font-medium">Inspections</span>
                  </div>
                  <Badge variant="secondary">
                    {stats.inspectionEvents}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-sm font-medium">Blocks Bypassed</span>
                  </div>
                  <Badge variant="default">
                    {stats.bypassedBlocks}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Packet Log */}
          <div className="lg:col-span-1">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Activity className="w-5 h-5" />
                  Packet Flow
                </CardTitle>
                <CardDescription>
                  Real-time packet transmission log
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4" ref={scrollRef}>
                  <div className="space-y-2">
                    {packetLogs.length === 0 ? (
                      <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                        <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p className="text-sm">No packets yet</p>
                        <p className="text-xs mt-1">Connect to start the transport</p>
                      </div>
                    ) : (
                      packetLogs.map((log, index) => (
                        <div
                          key={log.id}
                          className={`p-3 rounded-lg border-l-4 ${
                            log.type === 'sent' ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10' :
                            log.type === 'received' ? 'border-green-500 bg-green-50/50 dark:bg-green-900/10' :
                            log.type === 'retransmitted' ? 'border-yellow-500 bg-yellow-50/50 dark:bg-yellow-900/10' :
                            'border-red-500 bg-red-50/50 dark:bg-red-900/10'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className={`flex items-center gap-1.5 ${getPacketColor(log.type)}`}>
                              {getPacketIcon(log.type)}
                              <span className="text-xs font-medium uppercase">{log.type}</span>
                            </div>
                            {log.stealth && (
                              <EyeOff className="w-3 h-3 text-violet-500" />
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="text-slate-500">Seq:</span>{' '}
                              <span className="font-mono">{log.sequence}</span>
                            </div>
                            {log.ack !== null && (
                              <div>
                                <span className="text-slate-500">ACK:</span>{' '}
                                <span className="font-mono">{log.ack}</span>
                              </div>
                            )}
                            <div>
                              <span className="text-slate-500">Size:</span>{' '}
                              <span className="font-mono">{log.size}B</span>
                            </div>
                            <div>
                              <span className="text-slate-500">Time:</span>{' '}
                              <span className="font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Info Banner */}
        <Card className="mt-6 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 border-violet-200 dark:border-violet-800">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg shrink-0">
                <Shield className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-50 mb-1">
                  Production-Grade Resilient Transport
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  This system provides enterprise-grade resilient communication with AES-256-GCM encryption, token-based authentication, and geo-firewall simulation capabilities.
                  Features include TCP-like reliability, adaptive timeout management, traffic normalization, and intelligent backoff algorithms.
                  Select regional presets to simulate real-world network conditions and observe how encryption and stealth mode work together to bypass geo-firewalls.
                  Deploy with proper security configuration following the production guide.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm mt-auto">
        <div className="container mx-auto px-4 py-4">
          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            Resilient Transport Protocol • Production Edition v2.0
          </p>
        </div>
      </footer>
    </div>
  )
}