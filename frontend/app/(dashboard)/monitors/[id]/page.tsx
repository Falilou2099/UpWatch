"use client"

import { use, useMemo, useEffect, useState } from "react"
import Link from "next/link"
import { Header } from "@/components/dashboard/header"
import { fetchMonitors, generateUptimeData, generateResponseTimeData } from "@/lib/data"
import type { Monitor } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ArrowLeft,
  ExternalLink,
  Clock,
  Activity,
  Gauge,
  Calendar,
} from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts"

export default function MonitorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [monitor, setMonitor] = useState<Monitor | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadMonitor() {
      const monitors = await fetchMonitors()
      const found = monitors.find((m) => m.id === id)
      setMonitor(found || null)
      setLoading(false)
    }
    loadMonitor()
    
    // Refresh every 10 seconds
    const interval = setInterval(loadMonitor, 10000)
    return () => clearInterval(interval)
  }, [id])

  const uptimeData = useMemo(() => generateUptimeData(30), [])
  const responseData = useMemo(() => generateResponseTimeData(24), [])

  if (loading) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center">
        <p className="text-muted-foreground">Loading monitor details...</p>
      </div>
    )
  }

  if (!monitor) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center">
        <h2 className="text-xl font-semibold text-foreground">
          Monitor not found
        </h2>
        <Link href="/monitors" className="mt-4 text-primary hover:underline">
          Back to Monitors
        </Link>
      </div>
    )
  }

  const statusConfig = {
    online: {
      label: "ONLINE",
      className: "bg-success/20 text-success border-success/30",
      dotColor: "bg-success",
    },
    offline: {
      label: "OFFLINE",
      className: "bg-destructive/20 text-destructive border-destructive/30",
      dotColor: "bg-destructive",
    },
    paused: {
      label: "PAUSED",
      className: "bg-warning/20 text-warning border-warning/30",
      dotColor: "bg-warning",
    },
  }

  const config = statusConfig[monitor.status]
  const chartGreen = "#22c55e"
  const chartBlue = "#3b82f6"

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/monitors">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <Header
          title={monitor.name}
          description={monitor.url}
          showActions={false}
        />
        <div className="ml-auto flex items-center gap-3">
          <Badge variant="outline" className={config.className}>
            <span className={`mr-1.5 h-2 w-2 rounded-full ${config.dotColor}`} />
            {config.label}
          </Badge>
          <Button variant="outline" size="sm" asChild>
            <a href={monitor.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-2 h-4 w-4" />
              Visit Site
            </a>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-success/20">
              <Activity className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Uptime</p>
              <p className="text-2xl font-bold text-foreground">
                {monitor.uptime}%
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-info/20">
              <Gauge className="h-6 w-6 text-info" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Response Time</p>
              <p className="text-2xl font-bold text-foreground">
                {monitor.responseTime}ms
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-warning/20">
              <Clock className="h-6 w-6 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Check Interval</p>
              <p className="text-2xl font-bold text-foreground">
                {monitor.checkInterval}s
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/20">
              <Calendar className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="text-2xl font-bold text-foreground">
                {monitor.createdAt.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-foreground">
              Response Time (24h)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={responseData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis
                    dataKey="time"
                    stroke="#666"
                    tick={{ fill: "#666" }}
                    tickLine={{ stroke: "#666" }}
                  />
                  <YAxis
                    stroke="#666"
                    tick={{ fill: "#666" }}
                    tickLine={{ stroke: "#666" }}
                    unit="ms"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1a1a2e",
                      border: "1px solid #333",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ color: "#fff" }}
                    itemStyle={{ color: chartBlue }}
                  />
                  <Area
                    type="monotone"
                    dataKey="responseTime"
                    stroke={chartBlue}
                    fill={chartBlue}
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-foreground">Uptime History (30 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1">
              {uptimeData.map((day, index) => (
                <div
                  key={index}
                  className={`h-8 w-2 rounded-sm ${
                    day.status === "up" ? "bg-success" : "bg-destructive"
                  }`}
                  title={`${day.timestamp.toLocaleDateString()} - ${
                    day.status === "up" ? "Online" : "Offline"
                  }`}
                />
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>30 days ago</span>
              <span>Today</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-foreground">Recent Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { time: "2 minutes ago", event: "Check completed", status: "success" },
              { time: "1 hour ago", event: "Response time spike detected", status: "warning" },
              { time: "3 hours ago", event: "SSL certificate valid", status: "success" },
              { time: "1 day ago", event: "Check completed", status: "success" },
            ].map((event, index) => (
              <div
                key={index}
                className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-2 w-2 rounded-full ${
                      event.status === "success"
                        ? "bg-success"
                        : event.status === "warning"
                        ? "bg-warning"
                        : "bg-destructive"
                    }`}
                  />
                  <span className="text-foreground">{event.event}</span>
                </div>
                <span className="text-sm text-muted-foreground">{event.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
