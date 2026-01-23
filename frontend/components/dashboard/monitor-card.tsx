import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Monitor } from "@/lib/types"
import { formatDistanceToNow } from "@/lib/utils"

interface MonitorCardProps {
  monitor: Monitor
}

export function MonitorCard({ monitor }: MonitorCardProps) {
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

  return (
    <Link href={`/monitors/${monitor.id}`}>
      <Card className="border-border bg-card transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              {monitor.name}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">{monitor.url}</p>
          </div>
          <Badge variant="outline" className={config.className}>
            <span className={`mr-1.5 h-2 w-2 rounded-full ${config.dotColor}`} />
            {config.label}
          </Badge>
        </div>

        <div className="mt-5 flex items-center gap-6 border-t border-border pt-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Response
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {monitor.responseTime}ms
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Uptime
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {monitor.uptime}%
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Last Check
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {formatDistanceToNow(monitor.lastCheck)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
    </Link>
  )
}
