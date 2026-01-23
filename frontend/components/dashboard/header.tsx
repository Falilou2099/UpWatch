"use client"

import { Button } from "@/components/ui/button"
import { RefreshCw, Plus } from "lucide-react"

interface HeaderProps {
  title: string
  description?: string
  showActions?: boolean
  onRefresh?: () => void
  onAddMonitor?: () => void
}

export function Header({
  title,
  description,
  showActions = true,
  onRefresh,
  onAddMonitor,
}: HeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-muted-foreground">{description}</p>
        )}
      </div>
      {showActions && (
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="gap-2 bg-transparent"
            onClick={onRefresh}
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button className="gap-2 bg-primary hover:bg-primary/90" onClick={onAddMonitor}>
            <Plus className="h-4 w-4" />
            Add Monitor
          </Button>
        </div>
      )}
    </div>
  )
}
