import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function formatDateTime(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function getDaysUntilExpiry(expiryDate: string | Date): number {
  const today = new Date()
  const expiry = new Date(expiryDate)
  const diffTime = expiry.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

export function getExpiryStatus(
  expiryDate: string | Date
): "expired" | "expiring-soon" | "valid" {
  const days = getDaysUntilExpiry(expiryDate)
  if (days < 0) return "expired"
  if (days <= 30) return "expiring-soon"
  return "valid"
}

export function getStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    active: "bg-green-500",
    expired: "bg-red-500",
    pending: "bg-yellow-500",
    processing: "bg-blue-500",
    draft: "bg-gray-500",
    approved: "bg-blue-600",
    completed: "bg-green-600",
    rejected: "bg-red-600",
    cancelled: "bg-gray-600",
  }
  return statusColors[status] || "bg-gray-500"
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.substring(0, length) + "..."
}
