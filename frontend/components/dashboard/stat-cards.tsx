import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, Clock, ArrowUp } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  subtitleType?: "increase" | "decrease" | "neutral" | "excellent"
  icon?: React.ReactNode
}

function StatCard({
  title,
  value,
  subtitle,
  subtitleType = "neutral",
  icon,
}: StatCardProps) {
  const subtitleColors = {
    increase: "text-success",
    decrease: "text-destructive",
    neutral: "text-muted-foreground",
    excellent: "text-success",
  }

  return (
    <Card className="border-border bg-card">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {title}
          </span>
          {icon}
        </div>
        <p className="mt-3 text-4xl font-bold tracking-tight text-foreground">
          {value}
        </p>
        {subtitle && (
          <p
            className={cn(
              "mt-2 flex items-center gap-1 text-sm",
              subtitleColors[subtitleType]
            )}
          >
            {subtitleType === "increase" && <ArrowUp className="h-3 w-3" />}
            {subtitle}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

interface StatCardsProps {
  stats: {
    totalMonitors: number
    operational: number
    offline: number
    avgUptime: number
  }
}

export function StatCards({ stats }: StatCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Monitors"
        value={stats.totalMonitors}
        subtitle="Increased from last month"
        subtitleType="increase"
        icon={<TrendingUp className="h-5 w-5 text-muted-foreground" />}
      />
      <StatCard
        title="Operational"
        value={stats.operational}
        subtitle="Increased from last month"
        subtitleType="increase"
        icon={<TrendingUp className="h-5 w-5 text-muted-foreground" />}
      />
      <StatCard
        title="Offline"
        value={stats.offline}
        subtitle={stats.offline === 0 ? "No change" : `${stats.offline} service(s) down`}
        subtitleType={stats.offline === 0 ? "neutral" : "decrease"}
        icon={<TrendingUp className="h-5 w-5 text-muted-foreground" />}
      />
      <StatCard
        title="Avg Uptime"
        value={`${stats.avgUptime}%`}
        subtitle={stats.avgUptime >= 99 ? "Excellent" : stats.avgUptime >= 95 ? "Good" : "Needs attention"}
        subtitleType={stats.avgUptime >= 99 ? "excellent" : "neutral"}
        icon={<Clock className="h-5 w-5 text-muted-foreground" />}
      />
    </div>
  )
}
