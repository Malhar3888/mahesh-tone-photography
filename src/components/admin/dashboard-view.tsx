"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Eye,
  FileEdit,
  Film,
  Image as ImageIcon,
  Lightbulb,
  MessageSquare,
  Plus,
  Settings,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useLiveAnalytics } from "@/hooks/use-live-visitors";
import { formatDateTime } from "@/lib/utils";
import type { DashboardMetrics, GalleryImage, Inquiry } from "@/types/database";

interface DashboardViewProps {
  metrics: DashboardMetrics;
  recentInquiries: Inquiry[];
  latestImages: GalleryImage[];
}

export function DashboardView({
  metrics,
  recentInquiries,
  latestImages,
}: DashboardViewProps) {
  const { liveVisitors, totalViews } = useLiveAnalytics(metrics.totalSiteViews);

  const statCards = [
    {
      label: "Live Visitors",
      value: liveVisitors,
      sub: "Currently on site",
      icon: Activity,
      href: "/",
      external: true,
      liveDot: true,
    },
    {
      label: "Total Views",
      value: totalViews,
      sub: "All time site visits",
      icon: Eye,
      href: "/admin/dashboard",
      external: false,
      liveDot: false,
    },
    {
      label: "Gallery Images",
      value: metrics.totalGalleryImages,
      sub: `Total photos in portfolio (${metrics.publishedGalleryImages} published)`,
      icon: ImageIcon,
      href: "/admin/gallery",
      external: false,
      liveDot: false,
    },
    {
      label: "Total Messages",
      value: metrics.totalInquiries,
      sub: `${metrics.unreadInquiries} unread · ${metrics.newInquiries} new`,
      icon: MessageSquare,
      href: "/admin/messages",
      external: false,
      liveDot: false,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Real-time overview of site visitors, views, portfolio media, and customer messages.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button asChild>
            <Link href="/admin/gallery">
              <Plus className="h-4 w-4" />
              Upload Photos
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/videos">
              <Film className="h-4 w-4" />
              Add Video
            </Link>
          </Button>
        </div>
      </div>

      {!metrics.analyticsConfigured && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-medium">
              Run analytics migration to persist Total Views
            </p>
            <p className="mt-0.5">
              Execute{" "}
              <code className="font-mono">
                supabase/migrations/013_create_analytics.sql
              </code>{" "}
              in your Supabase SQL Editor to store all-time site visits in{" "}
              <code className="font-mono">public.site_visits</code>.
            </p>
          </div>
        </div>
      )}

      {/* Primary Overview Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon;
          const cardContent = (
            <Card className="transition-colors hover:border-[#6038F5]/40">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-medium text-gray-500">
                    {item.label}
                    {item.liveDot && (
                      <span
                        aria-hidden="true"
                        className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500"
                      />
                    )}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6038F5]/10 text-[#6038F5]">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-3xl font-semibold text-gray-900">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-gray-500">{item.sub}</p>
              </CardContent>
            </Card>
          );

          return item.external ? (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {cardContent}
            </a>
          ) : (
            <Link key={item.label} href={item.href}>
              {cardContent}
            </Link>
          );
        })}
      </div>

      {/* Secondary Studio Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link
          href="/admin/videos"
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 transition-colors hover:border-[#6038F5]/40"
        >
          <p className="text-xs text-gray-500">Total Videos</p>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {metrics.totalVideos}{" "}
            <span className="text-xs font-normal text-gray-400">
              ({metrics.publishedVideos} published)
            </span>
          </p>
        </Link>
        <Link
          href="/admin/messages"
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 transition-colors hover:border-[#6038F5]/40"
        >
          <p className="text-xs text-gray-500">Unread Messages</p>
          <p className="mt-1 text-lg font-semibold text-[#6038F5]">
            {metrics.unreadInquiries}
          </p>
        </Link>
        <Link
          href="/admin/messages"
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 transition-colors hover:border-[#6038F5]/40"
        >
          <p className="text-xs text-gray-500">Contacted</p>
          <p className="mt-1 text-lg font-semibold text-amber-600">
            {metrics.contactedInquiries}
          </p>
        </Link>
        <Link
          href="/admin/messages"
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 transition-colors hover:border-[#6038F5]/40"
        >
          <p className="text-xs text-gray-500">Completed</p>
          <p className="mt-1 text-lg font-semibold text-emerald-600">
            {metrics.completedInquiries}
          </p>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Inquiries by Status Chart (Real PostgreSQL Data) */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Inquiry Pipeline</CardTitle>
            <CardDescription>
              Distribution of real customer inquiries across workflow statuses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {metrics.totalInquiries > 0 ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={metrics.inquiriesByStatus}
                    margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis
                      dataKey="status"
                      tick={{ fontSize: 12, fill: "#6B7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: "#6B7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        borderColor: "#E5E7EB",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      dataKey="count"
                      name="Inquiries"
                      fill="#6038F5"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50/50 text-center">
                <MessageSquare className="h-8 w-8 text-gray-400" />
                <p className="mt-2 text-sm font-medium text-gray-700">
                  No inquiries received yet
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Real inquiry status metrics will appear here once visitors submit the contact form.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions & Tips */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Jump directly to common studio updates.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Link
                href="/admin/gallery"
                className="flex items-center justify-between rounded-lg border border-gray-200 p-3 text-sm font-medium text-gray-700 hover:border-[#6038F5] hover:text-[#6038F5]"
              >
                <span className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  Gallery
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/admin/videos"
                className="flex items-center justify-between rounded-lg border border-gray-200 p-3 text-sm font-medium text-gray-700 hover:border-[#6038F5] hover:text-[#6038F5]"
              >
                <span className="flex items-center gap-2">
                  <Film className="h-4 w-4" />
                  Videos
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/admin/content"
                className="flex items-center justify-between rounded-lg border border-gray-200 p-3 text-sm font-medium text-gray-700 hover:border-[#6038F5] hover:text-[#6038F5]"
              >
                <span className="flex items-center gap-2">
                  <FileEdit className="h-4 w-4" />
                  Content Editor
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/admin/settings"
                className="flex items-center justify-between rounded-lg border border-gray-200 p-3 text-sm font-medium text-gray-700 hover:border-[#6038F5] hover:text-[#6038F5]"
              >
                <span className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Studio Settings
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-[#6038F5]" />
                Website Management Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs leading-relaxed text-gray-600">
              <p>
                • Upload 15–20 curated wedding and family photographs and set
                descriptive alt text for SEO.
              </p>
              <p>
                • Manage customer messages in real time under Messages, or log
                phone inquiries directly.
              </p>
              <p>
                • Upload your hero wedding photograph and Mahesh Tone portrait
                in Content Editor or Settings.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Inquiries & Latest Images */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Inquiries</CardTitle>
              <CardDescription>Latest booking inquiries received.</CardDescription>
            </div>
            <Link
              href="/admin/messages"
              className="text-xs font-medium text-[#6038F5] hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {recentInquiries.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {recentInquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {inq.full_name}
                        {!inq.is_read && (
                          <span className="ml-2 inline-block h-2 w-2 rounded-full bg-[#6038F5]" />
                        )}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {inq.mobile_number}
                        {inq.event_type ? ` · ${inq.event_type}` : ""}
                        {inq.event_venue ? ` · ${inq.event_venue}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Badge
                        variant={inq.status === "new" ? "default" : "secondary"}
                      >
                        {inq.status}
                      </Badge>
                      <span className="text-[11px] text-gray-400">
                        {formatDateTime(inq.created_at)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-gray-500">
                No inquiries yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Latest Uploaded Images</CardTitle>
              <CardDescription>Most recent gallery additions.</CardDescription>
            </div>
            <Link
              href="/admin/gallery"
              className="text-xs font-medium text-[#6038F5] hover:underline"
            >
              Manage
            </Link>
          </CardHeader>
          <CardContent>
            {latestImages.length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {latestImages.map((img) => (
                  <div
                    key={img.id}
                    className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
                  >
                    <Image
                      src={img.image_url}
                      alt={img.alt_text || img.title}
                      fill
                      sizes="200px"
                      className="object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                      <p className="truncate text-xs font-medium text-white">
                        {img.title}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-gray-500">
                No images uploaded yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
