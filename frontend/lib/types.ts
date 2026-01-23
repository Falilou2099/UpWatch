export interface Monitor {
  id: string
  name: string
  url: string
  status: "online" | "offline" | "paused"
  responseTime: number
  uptime: number
  lastCheck: Date
  checkInterval: number
  createdAt: Date
}

export interface Alert {
  id: string
  monitorId: string
  monitorName: string
  type: "down" | "up" | "slow_response" | "ssl_expiring"
  message: string
  timestamp: Date
  acknowledged: boolean
}

export interface UptimeData {
  timestamp: Date
  status: "up" | "down"
  responseTime: number
}

export interface DashboardStats {
  totalMonitors: number
  operational: number
  offline: number
  avgUptime: number
}
