'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Activity, CheckCircle2, Wifi, AlertTriangle } from 'lucide-react'

export default function Home() {
  const [isBackendAvailable, setIsBackendAvailable] = useState(false)
  const [checkingBackend, setCheckingBackend] = useState(true)

  useEffect(() => {
    // Check if backend is available
    const checkBackend = () => {
      try {
        const ws = new WebSocket('/?XTransformPort=3003')
        ws.onopen = () => {
          setIsBackendAvailable(true)
          setCheckingBackend(false)
          ws.close()
        }
        ws.onerror = () => {
          setIsBackendAvailable(false)
          setCheckingBackend(false)
        }
        ws.onclose = () => {
          if (checkingBackend) {
            setIsBackendAvailable(false)
            setCheckingBackend(false)
          }
        }

        // Timeout after 3 seconds
        setTimeout(() => {
          setIsBackendAvailable(false)
          setCheckingBackend(false)
          ws.close()
        }, 3000)
      } catch {
        setIsBackendAvailable(false)
        setCheckingBackend(false)
      }
    }

    checkBackend()
  }, [checkingBackend])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex flex-col">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                  Resilient Transport Protocol
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Production-grade resilient communication
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {checkingBackend ? (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse" />
                  Checking...
                </div>
              ) : isBackendAvailable ? (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  <Wifi className="w-4 h-4" />
                  Backend Online
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                  <AlertTriangle className="w-4 h-4" />
                  Frontend Only
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 flex-1">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Status Card */}
          <Card className={isBackendAvailable
            ? "bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border-emerald-200 dark:border-emerald-800"
            : "bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border-amber-200 dark:border-amber-800"
          }>
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg shrink-0 ${isBackendAvailable ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-amber-100 dark:bg-amber-900/30'}`}>
                  {isBackendAvailable ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  )}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-50 mb-2">
                    {isBackendAvailable ? 'Full System Online' : 'Frontend Deployment Active'}
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400 mb-4">
                    {isBackendAvailable
                      ? 'All systems operational. The transport protocol service is connected and ready.'
                      : 'The frontend is deployed successfully. The backend transport service requires a separate deployment.'}
                  </p>

                  {isBackendAvailable ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-white dark:bg-slate-800 rounded-lg">
                        <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">✓</div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">Frontend</div>
                      </div>
                      <div className="text-center p-3 bg-white dark:bg-slate-800 rounded-lg">
                        <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">✓</div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">Backend</div>
                      </div>
                      <div className="text-center p-3 bg-white dark:bg-slate-800 rounded-lg">
                        <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">✓</div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">WebSocket</div>
                      </div>
                      <div className="text-center p-3 bg-white dark:bg-slate-800 rounded-lg">
                        <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">✓</div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">Encryption</div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-lg">
                        <span className="text-sm font-medium">Next.js Frontend</span>
                        <Badge variant="default" className="bg-emerald-500">Deployed</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-lg">
                        <span className="text-sm font-medium">Transport Service</span>
                        <Badge variant="outline" className="text-amber-600 dark:text-amber-400">Not Connected</Badge>
                      </div>
                      <div className="p-4 bg-white dark:bg-slate-800 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          <strong>Note:</strong> To enable the full transport protocol features, deploy the backend service
                          from <code className="bg-slate-100 dark:bg-slate-700 px-1 py-0.5 rounded">mini-services/transport-service</code> and configure
                          the WebSocket endpoint. The frontend currently operates in display-only mode.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mb-4">
                  <Activity className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <CardTitle>Adaptive Protocol</CardTitle>
                <CardDescription>
                  TCP-like reliability with congestion control and intelligent retransmission
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <CardTitle>End-to-End Security</CardTitle>
                <CardDescription>
                  AES-256-GCM encryption with per-packet IVs and timing-safe authentication
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/30 rounded-lg flex items-center justify-center mb-4">
                  <Wifi className="w-6 h-6 text-violet-600 dark:text-violet-400" />
                </div>
                <CardTitle>Geo-Firewall Bypass</CardTitle>
                <CardDescription>
                  Traffic normalization and stealth mode for restrictive network environments
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          {/* Deployment Info */}
          <Card>
            <CardHeader>
              <CardTitle>System Architecture</CardTitle>
              <CardDescription>
                Frontend and backend can be deployed independently
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-slate-50 mb-2">Frontend (Current Deployment)</h4>
                  <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1 ml-4">
                    <li>• Next.js 16 with App Router</li>
                    <li>• TypeScript & Tailwind CSS</li>
                    <li>• shadcn/ui components</li>
                    <li>• Real-time visualization interface</li>
                    <li>• Responsive design & dark mode</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-slate-50 mb-2">Backend Service (Separate Deployment)</h4>
                  <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1 ml-4">
                    <li>• WebSocket server on port 3003</li>
                    <li>• AES-256-GCM encryption</li>
                    <li>• Token-based authentication</li>
                    <li>• Geo-firewall simulation</li>
                    <li>• Network condition simulation</li>
                  </ul>
                </div>

                <div className="p-4 bg-violet-50 dark:bg-violet-900/20 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    <strong>For full functionality:</strong> Deploy both frontend and backend services. The frontend automatically
                    detects the backend availability and enables full features when connected, or operates in display mode
                    when standalone.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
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