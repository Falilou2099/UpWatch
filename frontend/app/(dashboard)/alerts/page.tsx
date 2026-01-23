"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/dashboard/header"
import { fetchMonitors } from "@/lib/data"
import type { Monitor } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Bell,
  BellOff,
  Shield,
  ExternalLink,
} from "lucide-react"
import { formatDistanceToNow } from "@/lib/utils"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import Loading from "./loading"
import Link from "next/link"

const AlertTypeConfig = {
  down: {
    icon: XCircle,
    label: "Down",
    className: "bg-destructive/20 text-destructive border-destructive/30",
    iconColor: "text-destructive",
  },
  up: {
    icon: CheckCircle2,
    label: "Recovered",
    className: "bg-success/20 text-success border-success/30",
    iconColor: "text-success",
  },
  slow_response: {
    icon: Clock,
    label: "Slow Response",
    className: "bg-warning/20 text-warning border-warning/30",
    iconColor: "text-warning",
  },
  ssl_expiring: {
    icon: Shield,
    label: "SSL Expiring",
    className: "bg-warning/20 text-warning border-warning/30",
    iconColor: "text-warning",
  },
}

interface AlertItem {
  id: string
  monitorId: string
  monitorName: string
  url: string
  type: 'down' | 'slow_response'
  message: string
  timestamp: Date
  acknowledged: boolean
}

const AlertsPage = () => {
  const [monitors, setMonitors] = useState<Monitor[]>([])
  const [alerts, setAlerts] = useState<AlertItem[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const searchParams = useSearchParams()

  useEffect(() => {
    async function loadMonitors() {
      const data = await fetchMonitors()
      setMonitors(data)
      
      // Générer les alertes depuis les monitors offline
      const newAlerts: AlertItem[] = data
        .filter(m => m.status === 'offline')
        .map(m => ({
          id: `alert-${m.id}`,
          monitorId: m.id,
          monitorName: m.name,
          url: m.url,
          type: 'down' as const,
          message: `${m.name} is currently offline and not responding`,
          timestamp: m.lastCheck,
          acknowledged: false,
        }))
      
      // Ajouter les alertes pour les réponses lentes
      const slowAlerts: AlertItem[] = data
        .filter(m => m.status === 'online' && m.responseTime > 1000)
        .map(m => ({
          id: `alert-slow-${m.id}`,
          monitorId: m.id,
          monitorName: m.name,
          url: m.url,
          type: 'slow_response' as const,
          message: `${m.name} is responding slowly (${m.responseTime}ms)`,
          timestamp: m.lastCheck,
          acknowledged: false,
        }))
      
      setAlerts([...newAlerts, ...slowAlerts])
      setLoading(false)
    }
    loadMonitors()
    
    // Refresh every 10 seconds
    const interval = setInterval(loadMonitors, 10000)
    return () => clearInterval(interval)
  }, [])

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSearch =
      alert.monitorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.url.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = typeFilter === "all" || alert.type === typeFilter
    return matchesSearch && matchesType
  })

  const handleAcknowledge = (id: string) => {
    setAlerts(
      alerts.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
    )
  }

  const handleDismiss = (id: string) => {
    setAlerts(alerts.filter((a) => a.id !== id))
  }

  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged).length
  const downCount = alerts.filter((a) => a.type === 'down').length
  const slowCount = alerts.filter((a) => a.type === 'slow_response').length

  return (
    <div className="space-y-8">
      <Header
        title="Alerts"
        description="View and manage your monitoring alerts."
        showActions={false}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-destructive/20">
              <XCircle className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Services Down</p>
              <p className="text-2xl font-bold text-foreground">
                {downCount}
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
              <p className="text-sm text-muted-foreground">Slow Response</p>
              <p className="text-2xl font-bold text-foreground">
                {slowCount}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-info/20">
              <AlertTriangle className="h-6 w-6 text-info" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Unacknowledged</p>
              <p className="text-2xl font-bold text-foreground">
                {unacknowledgedCount}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-success/20">
              <CheckCircle2 className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Acknowledged</p>
              <p className="text-2xl font-bold text-foreground">
                {alerts.filter((a) => a.acknowledged).length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-foreground">Recent Alerts</CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search alerts..."
                  className="border-border bg-background pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[180px] border-border bg-background">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent className="border-border bg-card">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="down">Down</SelectItem>
                  <SelectItem value="slow_response">Slow Response</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">Loading alerts...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.length === 0 ? (
                <div className="py-12 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
                  <p className="mt-4 text-lg font-medium text-foreground">All systems operational</p>
                  <p className="mt-2 text-sm text-muted-foreground">No alerts at this time.</p>
                </div>
              ) : (
                filteredAlerts.map((alert) => {
                  const config = AlertTypeConfig[alert.type]
                  const Icon = config.icon
                  return (
                    <div
                      key={alert.id}
                      className={`flex items-start justify-between rounded-lg border p-4 ${
                        alert.acknowledged
                          ? "border-border bg-card/50"
                          : "border-border bg-card"
                      }`}
                    >
                      <div className="flex items-start gap-4 flex-1">
                        <div
                          className={`mt-0.5 flex h-10 w-10 items-center justify-center rounded-lg ${
                            alert.type === "down"
                              ? "bg-destructive/20"
                              : "bg-warning/20"
                          }`}
                        >
                          <Icon className={`h-5 w-5 ${config.iconColor}`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link href={`/monitors/${alert.monitorId}`}>
                              <h3 className="font-medium text-foreground hover:text-primary cursor-pointer">
                                {alert.monitorName}
                              </h3>
                            </Link>
                            <Badge variant="outline" className={config.className}>
                              {config.label}
                            </Badge>
                            {alert.acknowledged && (
                              <Badge
                                variant="outline"
                                className="border-muted-foreground/30 text-muted-foreground"
                              >
                                Acknowledged
                              </Badge>
                            )}
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {alert.message}
                          </p>
                          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                            <span>{formatDistanceToNow(alert.timestamp)}</span>
                            <span>•</span>
                            <a 
                              href={alert.url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 hover:text-primary"
                            >
                              {alert.url}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        {!alert.acknowledged && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAcknowledge(alert.id)}
                          >
                            Acknowledge
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => handleDismiss(alert.id)}
                        >
                          Dismiss
                        </Button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-foreground">Alert Preferences</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-foreground">Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive alerts via email when a monitor goes down
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-foreground">Slack Integration</Label>
                <p className="text-sm text-muted-foreground">
                  Send alerts to your Slack channel
                </p>
              </div>
              <Switch />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-foreground">SMS Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Get SMS notifications for critical alerts
                </p>
              </div>
              <Switch />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-foreground">Recovery Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Notify when a service recovers from downtime
                </p>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <AlertsPage />
    </Suspense>
  )
}
