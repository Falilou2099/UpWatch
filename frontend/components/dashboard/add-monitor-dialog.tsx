"use client"

import React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface AddMonitorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (monitor: { name: string; url: string; interval: number }) => void
}

export function AddMonitorDialog({
  open,
  onOpenChange,
  onAdd,
}: AddMonitorDialogProps) {
  const [name, setName] = useState("")
  const [url, setUrl] = useState("")
  const [interval, setInterval] = useState("60")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name && url) {
      onAdd({ name, url, interval: parseInt(interval) })
      setName("")
      setUrl("")
      setInterval("60")
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-border bg-card sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-foreground">Add New Monitor</DialogTitle>
          <DialogDescription>
            Enter the details for the service you want to monitor.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="My Service"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-border bg-background"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                placeholder="https://example.com"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="border-border bg-background"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="interval">Check Interval</Label>
              <Select value={interval} onValueChange={setInterval}>
                <SelectTrigger className="border-border bg-background">
                  <SelectValue placeholder="Select interval" />
                </SelectTrigger>
                <SelectContent className="border-border bg-card">
                  <SelectItem value="30">Every 30 seconds</SelectItem>
                  <SelectItem value="60">Every 1 minute</SelectItem>
                  <SelectItem value="300">Every 5 minutes</SelectItem>
                  <SelectItem value="600">Every 10 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90">
              Add Monitor
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
