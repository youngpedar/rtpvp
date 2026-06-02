'use client'

import { useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Activity, BarChart3 } from 'lucide-react'

interface DataPoint {
  timestamp: number
  rtt: number
  throughput: number
}

interface RealTimeChartProps {
  data: DataPoint[]
  metric: 'rtt' | 'throughput'
  title: string
  color: string
  unit: string
  maxVal?: number
}

export function RealTimeChart({ 
  data, 
  metric, 
  title, 
  color, 
  unit,
  maxVal: propMaxVal 
}: RealTimeChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || data.length < 2) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Handle high-DPI displays
    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)

    const width = rect.width
    const height = rect.height
    const padding = { top: 20, right: 10, bottom: 30, left: 40 }
    const chartWidth = width - padding.left - padding.right
    const chartHeight = height - padding.top - padding.bottom

    // Clear canvas
    ctx.clearRect(0, 0, width, height)

    // Calculate scale
    const values = data.map(d => d[metric])
    let maxVal = propMaxVal || Math.max(...values, 1)
    const minVal = 0

    // If no max provided, add some headroom
    if (!propMaxVal) {
      maxVal = maxVal * 1.1
    }

    // Helper to map data to coordinates
    const getX = (index: number) => padding.left + (index / (data.length - 1)) * chartWidth
    const getY = (value: number) => padding.top + chartHeight - ((value - minVal) / (maxVal - minVal)) * chartHeight

    // Draw grid lines (horizontal)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)'
    ctx.lineWidth = 1
    const gridLines = 5
    for (let i = 0; i <= gridLines; i++) {
      const y = padding.top + (chartHeight / gridLines) * i
      ctx.beginPath()
      ctx.moveTo(padding.left, y)
      ctx.lineTo(width - padding.right, y)
      ctx.stroke()
      
      // Y-axis labels
      const val = maxVal - (maxVal / gridLines) * i
      ctx.fillStyle = '#94a3b8'
      ctx.font = '10px sans-serif'
      ctx.textAlign = 'right'
      ctx.fillText(val.toFixed(0), padding.left - 5, y + 3)
    }

    // Draw data line
    ctx.beginPath()
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'

    // Move to first point
    ctx.moveTo(getX(0), getY(data[0][metric]))

    // Draw lines between points
    for (let i = 1; i < data.length; i++) {
      ctx.lineTo(getX(i), getY(data[i][metric]))
    }
    ctx.stroke()

    // Draw area under the line (gradient)
    const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom)
    gradient.addColorStop(0, color.replace('rgb', 'rgba').replace(')', ', 0.2)'))
    gradient.addColorStop(1, color.replace('rgb', 'rgba').replace(')', ', 0.0)'))

    ctx.beginPath()
    ctx.moveTo(getX(0), getY(data[0][metric]))
    for (let i = 1; i < data.length; i++) {
      ctx.lineTo(getX(i), getY(data[i][metric]))
    }
    ctx.lineTo(getX(data.length - 1), height - padding.bottom)
    ctx.lineTo(getX(0), height - padding.bottom)
    ctx.closePath()
    ctx.fillStyle = gradient
    ctx.fill()

    // Draw dots on points (only for the last 20 points to avoid clutter)
    const startIndex = Math.max(0, data.length - 20)
    for (let i = startIndex; i < data.length; i++) {
      const x = getX(i)
      const y = getY(data[i][metric])

      ctx.beginPath()
      ctx.arc(x, y, 3, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
      ctx.strokeStyle = 'white'
      ctx.lineWidth = 1
      ctx.stroke()
    }

    // X-axis labels (time)
    const timeStep = Math.ceil(data.length / 5)
    ctx.fillStyle = '#94a3b8'
    ctx.font = '10px sans-serif'
    ctx.textAlign = 'center'
    
    for (let i = 0; i < data.length; i += timeStep) {
      const x = getX(i)
      const time = new Date(data[i].timestamp).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
      })
      ctx.fillText(time, x, height - 10)
    }

    // Current value indicator
    if (data.length > 0) {
      const lastVal = data[data.length - 1][metric]
      const lastX = getX(data.length - 1)
      const lastY = getY(lastVal)

      // Draw vertical line to current point
      ctx.beginPath()
      ctx.setLineDash([4, 4])
      ctx.strokeStyle = color
      ctx.lineWidth = 1
      ctx.moveTo(lastX, padding.top)
      ctx.lineTo(lastX, height - padding.bottom)
      ctx.stroke()
      ctx.setLineDash([])

      // Draw value badge
      const badgeText = `${lastVal.toFixed(1)} ${unit}`
      const badgePadding = 6
      ctx.font = 'bold 11px sans-serif'
      const textWidth = ctx.measureText(badgeText).width
      
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.roundRect(lastX - textWidth / 2 - badgePadding, lastY - 25, textWidth + badgePadding * 2, 20, 4)
      ctx.fill()

      ctx.fillStyle = 'white'
      ctx.textAlign = 'center'
      ctx.fillText(badgeText, lastX, lastY - 11)
    }

  }, [data, metric, color, unit, propMaxVal])

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          {metric === 'rtt' ? <Activity className="w-4 h-4 text-emerald-500" /> : <BarChart3 className="w-4 h-4 text-violet-500" />}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <canvas
          ref={canvasRef}
          className="w-full h-40"
          style={{ display: 'block' }}
        />
      </CardContent>
    </Card>
  )
}