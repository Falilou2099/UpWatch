"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/dashboard/header"
import { AddMonitorDialog } from "@/components/dashboard/add-monitor-dialog"
import { fetchMonitors, addMonitor, updateMonitor, deleteMonitor as deleteMonitorAPI } from "@/lib/data"
import type { Monitor } from "@/lib/types"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Search,
  MoreHorizontal,
  Pause,
  Play,
  Trash2,
  ExternalLink,
  Settings,
} from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "@/lib/utils"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import Loading from "./loading"

export default function MonitorsPage() {
  const searchParams = useSearchParams()
  const [monitors, setMonitors] = useState<Monitor[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(true)

  const loadMonitors = async () => {
    setIsLoading(true)
    const data = await fetchMonitors()
    setMonitors(data)
    setIsLoading(false)
  }

  useEffect(() => {
    loadMonitors()
    const interval = setInterval(loadMonitors, 10000)
    return () => clearInterval(interval)
  }, [])

  const filteredMonitors = monitors.filter((monitor) => {
    const matchesSearch =
      monitor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      monitor.url.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus =
      statusFilter === "all" || monitor.status === statusFilter
    return matchesSearch && matchesStatus
  })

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

  const handleTogglePause = (id: string) => {
    setMonitors(
      monitors.map((m) =>
        m.id === id
          ? { ...m, status: m.status === "paused" ? "online" : "paused" }
          : m
      )
    )
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this monitor?')) {
      const success = await deleteMonitorAPI(id)
      if (success) {
        await loadMonitors()
      }
    }
  }

  const handleRefresh = () => {
    loadMonitors()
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

  return (
    <Suspense fallback={<Loading />}>
      <div className="space-y-8">
        <Header
          title="Monitors"
          description="Manage and configure your monitoring endpoints."
          onRefresh={handleRefresh}
          onAddMonitor={() => setIsAddDialogOpen(true)}
        />

        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search monitors..."
                  className="border-border bg-background pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] border-border bg-background">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent className="border-border bg-card">
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="offline">Offline</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Name</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="text-muted-foreground">
                      Response
                    </TableHead>
                    <TableHead className="text-muted-foreground">Uptime</TableHead>
                    <TableHead className="text-muted-foreground">
                      Last Check
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Interval
                    </TableHead>
                    <TableHead className="text-right text-muted-foreground">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMonitors.map((monitor) => {
                    const config = statusConfig[monitor.status]
                    return (
                      <TableRow
                        key={monitor.id}
                        className="border-border hover:bg-secondary/50"
                      >
                        <TableCell>
                          <div>
                            <Link
                              href={`/monitors/${monitor.id}`}
                              className="font-medium text-foreground hover:text-primary"
                            >
                              {monitor.name}
                            </Link>
                            <p className="text-sm text-muted-foreground">
                              {monitor.url}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={config.className}>
                            <span
                              className={`mr-1.5 h-2 w-2 rounded-full ${config.dotColor}`}
                            />
                            {config.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-foreground">
                          {monitor.responseTime}ms
                        </TableCell>
                        <TableCell className="text-foreground">
                          {monitor.uptime}%
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDistanceToNow(monitor.lastCheck)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {monitor.checkInterval}s
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="border-border bg-card"
                            >
                              <DropdownMenuItem asChild>
                                <Link
                                  href={`/monitors/${monitor.id}`}
                                  className="cursor-pointer"
                                >
                                  <Settings className="mr-2 h-4 w-4" />
                                  View Details
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <a
                                  href={monitor.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="cursor-pointer"
                                >
                                  <ExternalLink className="mr-2 h-4 w-4" />
                                  Open URL
                                </a>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-border" />
                              <DropdownMenuItem
                                onClick={() => handleTogglePause(monitor.id)}
                                className="cursor-pointer"
                              >
                                {monitor.status === "paused" ? (
                                  <>
                                    <Play className="mr-2 h-4 w-4" />
                                    Resume
                                  </>
                                ) : (
                                  <>
                                    <Pause className="mr-2 h-4 w-4" />
                                    Pause
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(monitor.id)}
                                className="cursor-pointer text-destructive focus:text-destructive"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

            {filteredMonitors.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-muted-foreground">No monitors found.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <AddMonitorDialog
          open={isAddDialogOpen}
          onOpenChange={setIsAddDialogOpen}
          onAdd={handleAddMonitor}
        />
      </div>
    </Suspense>
  )
}
