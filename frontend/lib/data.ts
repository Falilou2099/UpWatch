import type { Monitor, Alert, UptimeData } from "./types"

const API_BASE_URL = typeof window !== 'undefined' ? '/api' : 'http://api-service:5000/api'
const PROBE_BASE_URL = typeof window !== 'undefined' ? '/probe' : 'http://probe-service:3000'

// Fetch monitors from API
export async function fetchMonitors(): Promise<Monitor[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/urls`)
    if (!response.ok) return []
    const data = await response.json()
    
    // Fetch probe data
    const probeResponse = await fetch(`${PROBE_BASE_URL}/targets`)
    const probeData = await probeResponse.json()
    
    // Map probe data by URL
    const probeMap: Record<string, any> = {}
    if (probeData.targets) {
      probeData.targets.forEach((target: any) => {
        probeMap[target.url] = target
      })
    }
    
    // Transform API data to Monitor format
    return data.map((url: any) => {
      const probe = probeMap[url.url]
      return {
        id: String(url.id),
        name: url.name,
        url: url.url,
        status: probe?.isUp ? "online" : "offline",
        responseTime: probe?.responseTime || 0,
        uptime: probe?.isUp ? 100 : 0,
        lastCheck: new Date(),
        checkInterval: 60,
        createdAt: new Date(url.created_at || Date.now()),
      }
    })
  } catch (error) {
    console.error('Error fetching monitors:', error)
    return []
  }
}

// Add monitor
export async function addMonitor(data: { name: string; url: string; active?: boolean }): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/urls`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, active: data.active ?? true })
    })
    return response.ok
  } catch (error) {
    console.error('Error adding monitor:', error)
    return false
  }
}

// Update monitor
export async function updateMonitor(id: string, data: { name: string; url: string; active?: boolean }): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/urls/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    return response.ok
  } catch (error) {
    console.error('Error updating monitor:', error)
    return false
  }
}

// Delete monitor
export async function deleteMonitor(id: string): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/urls/${id}`, {
      method: 'DELETE'
    })
    return response.ok
  } catch (error) {
    console.error('Error deleting monitor:', error)
    return false
  }
}

export const monitors: Monitor[] = []

export const alerts: Alert[] = [
  {
    id: "1",
    monitorId: "4",
    monitorName: "AWS Status",
    type: "down",
    message: "Service is not responding",
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    acknowledged: false,
  },
  {
    id: "2",
    monitorId: "2",
    monitorName: "GitHub",
    type: "slow_response",
    message: "Response time exceeded 500ms threshold",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    acknowledged: true,
  },
  {
    id: "3",
    monitorId: "1",
    monitorName: "Google",
    type: "up",
    message: "Service recovered after 2 minutes of downtime",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
    acknowledged: true,
  },
]

export function generateUptimeData(days: number = 30): UptimeData[] {
  const data: UptimeData[] = []
  const now = new Date()

  for (let i = days; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    const isDown = Math.random() < 0.02
    data.push({
      timestamp,
      status: isDown ? "down" : "up",
      responseTime: isDown ? 0 : Math.floor(Math.random() * 200) + 50,
    })
  }

  return data
}

export function generateResponseTimeData(hours: number = 24): Array<{ time: string; responseTime: number }> {
  const data: Array<{ time: string; responseTime: number }> = []
  const now = new Date()

  for (let i = hours; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000)
    data.push({
      time: timestamp.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      responseTime: Math.floor(Math.random() * 150) + 30,
    })
  }

  return data
}

export function getDashboardStats(monitorsList: Monitor[] = []) {
  const totalMonitors = monitorsList.length
  const operational = monitorsList.filter((m) => m.status === "online").length
  const offline = monitorsList.filter((m) => m.status === "offline").length
  const avgUptime = totalMonitors > 0 
    ? monitorsList.reduce((acc, m) => acc + m.uptime, 0) / totalMonitors
    : 100

  return {
    totalMonitors,
    operational,
    offline,
    avgUptime: Math.round(avgUptime * 10) / 10,
  }
}
