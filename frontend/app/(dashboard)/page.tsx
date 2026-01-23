"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Header } from "@/components/dashboard/header"
import { StatCards } from "@/components/dashboard/stat-cards"
import { MonitorCard } from "@/components/dashboard/monitor-card"
import { AddMonitorDialog } from "@/components/dashboard/add-monitor-dialog"
import { fetchMonitors, addMonitor, getDashboardStats } from "@/lib/data"
import type { Monitor } from "@/lib/types"
import { ArrowRight } from "lucide-react"

export default function DashboardPage() {
  const [monitors, setMonitors] = useState<Monitor[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const stats = getDashboardStats(monitors)
  const activeMonitors = monitors.filter((m) => m.status !== "paused").slice(0, 4)

  const loadMonitors = async () => {
    setIsLoading(true)
    const data = await fetchMonitors()
    setMonitors(data)
    setIsLoading(false)
  }

  useEffect(() => {
    loadMonitors()
    const interval = setInterval(loadMonitors, 10000) // Refresh every 10 seconds
    return () => clearInterval(interval)
  }, [])

  const handleAddMonitor = async (data: {
    name: string
    url: string
    interval: number
  }) => {
    const success = await addMonitor({ name: data.name, url: data.url, active: true })
    if (success) {
      await loadMonitors()
    }
  }

  const handleRefresh = () => {
    loadMonitors()
  }

  return (
    <div className="space-y-8">
      <Header
        title="Dashboard"
        description="Track, prioritize, and accomplish your monitoring tasks with ease."
        onRefresh={handleRefresh}
        onAddMonitor={() => setIsAddDialogOpen(true)}
      />

      <StatCards stats={stats} />

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">
            Active Monitors
          </h2>
          <Link
            href="/monitors"
            className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {activeMonitors.map((monitor) => (
            <MonitorCard key={monitor.id} monitor={monitor} />
          ))}
        </div>
      </div>

      <AddMonitorDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddMonitor}
      />
    </div>
  )
}
