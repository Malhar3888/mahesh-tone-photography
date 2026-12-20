"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PaginationControls } from "@/components/shared/pagination-controls";
import {
  AlertCircle,
  Calendar,
  CheckCheck,
  Download,
  Eye,
  Loader2,
  Mail,
  MailOpen,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  createAdminInquiryAction,
  deleteInquiryAction,
  markAllInquiriesReadAction,
  markInquiryAsReadAction,
  refreshInquiriesAction,
  updateInquiryStatusAction,
} from "@/actions/inquiry.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRealtimeInquiries } from "@/hooks/use-realtime-inquiries";
import {
  formatDate,
  formatDateTime,
  formatPhoneForTel,
  formatPhoneForWhatsApp,
} from "@/lib/utils";
import {
  INQUIRY_STATUSES,
  type Inquiry,
  type InquiryStatus,
} from "@/types/database";

interface MessagesManagerProps {
  initialInquiries: Inquiry[];
  initialError?: string | null;
}

const EVENT_TYPES = [
  "Wedding",
  "Engagement",
  "Family Occasion",
  "Other Ceremony",
] as const;

function getStatusVariant(status: InquiryStatus) {
  switch (status) {
    case "new":
      return "default" as const;
    case "read":
      return "info" as const;
    case "contacted":
      return "warning" as const;
    case "completed":
      return "success" as const;
    default:
      return "secondary" as const;
  }
}

export function MessagesManager({
  initialInquiries,
  initialError = null,
}: MessagesManagerProps) {
  const router = useRouter();
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [errorBanner, setErrorBanner] = useState<string | null>(initialError);
  const [statusFilter, setStatusFilter] = useState<"all" | InquiryStatus>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newMobile, setNewMobile] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newEventType, setNewEventType] = useState<string>("Wedding");
  const [newEventDate, setNewEventDate] = useState("");
  const [newVenue, setNewVenue] = useState("");
  const [newMessage, setNewMessage] = useState("");

  const realtimeStatus = useRealtimeInquiries({
    enabled: true,
    onInsert: (newInq) => {
      setInquiries((prev) => {
        if (prev.some((i) => i.id === newInq.id)) return prev;
        return [newInq, ...prev];
      });
    },
    onUpdate: (updated) => {
      setInquiries((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setSelected((prev) => (prev?.id === updated.id ? updated : prev));
    },
    onDelete: (deletedId) => {
      setInquiries((prev) => prev.filter((item) => item.id !== deletedId));
      setSelected((prev) => (prev?.id === deletedId ? null : prev));
    },
  });

  const unreadCount = useMemo(
    () => inquiries.filter((i) => !i.is_read).length,
    [inquiries]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter !== "all" && inq.status !== statusFilter) return false;
      if (q) {
        const match =
          inq.full_name.toLowerCase().includes(q) ||
          inq.mobile_number.toLowerCase().includes(q) ||
          (inq.email ?? "").toLowerCase().includes(q) ||
          (inq.event_venue ?? "").toLowerCase().includes(q) ||
          (inq.event_type ?? "").toLowerCase().includes(q) ||
          (inq.message ?? "").toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [inquiries, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedInquiries = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage]
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    const res = await refreshInquiriesAction();
    setRefreshing(false);

    if (!res.success || !res.data) {
      const msg = res.error || "Failed to refresh messages.";
      setErrorBanner(msg);
      toast.error(msg);
      return;
    }

    setErrorBanner(null);
    setInquiries(res.data);
    router.refresh();
    toast.success("Messages synced with database.");
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    setMarkingAll(true);
    const res = await markAllInquiriesReadAction();
    setMarkingAll(false);

    if (!res.success) {
      toast.error(res.error || "Failed to mark all as read.");
      return;
    }

    setInquiries((prev) =>
      prev.map((item) => ({
        ...item,
        is_read: true,
        status: item.status === "new" ? "read" : item.status,
      }))
    );
    router.refresh();
    toast.success("All messages marked as read.");
  };

  const handleCreateInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    const res = await createAdminInquiryAction({
      full_name: newName,
      mobile_number: newMobile,
      email: newEmail,
      event_type: newEventType,
      event_date: newEventDate,
      event_venue: newVenue,
      message: newMessage,
      website: "",
    });
    setCreating(false);

    if (!res.success || !res.data) {
      toast.error(res.error || "Could not save inquiry.");
      return;
    }

    setInquiries((prev) => [res.data!, ...prev]);
    setCreateOpen(false);
    setNewName("");
    setNewMobile("");
    setNewEmail("");
    setNewEventType("Wedding");
    setNewEventDate("");
    setNewVenue("");
    setNewMessage("");
    router.refresh();
    toast.success("Inquiry saved to database.");
  };

  const handleOpenDetails = async (inquiry: Inquiry) => {
    setSelected(inquiry);
    if (!inquiry.is_read) {
      const res = await markInquiryAsReadAction(inquiry.id);
      if (res.success && res.data) {
        setInquiries((prev) =>
          prev.map((item) => (item.id === inquiry.id ? res.data! : item))
        );
        setSelected(res.data);
        router.refresh();
      }
    }
  };

  const handleToggleRead = async (inquiry: Inquiry) => {
    const nextRead = !inquiry.is_read;
    const nextStatus: InquiryStatus =
      nextRead && inquiry.status === "new"
        ? "read"
        : !nextRead && inquiry.status === "read"
        ? "new"
        : inquiry.status;

    const res = await updateInquiryStatusAction({
      id: inquiry.id,
      status: nextStatus,
      is_read: nextRead,
    });

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to update read status.");
      return;
    }

    setInquiries((prev) =>
      prev.map((item) => (item.id === inquiry.id ? res.data! : item))
    );
    if (selected?.id === inquiry.id) setSelected(res.data);
    router.refresh();
  };

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    const res = await updateInquiryStatusAction({ id, status });
    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to update status.");
      return;
    }

    setInquiries((prev) =>
      prev.map((item) => (item.id === id ? res.data! : item))
    );
    if (selected?.id === id) setSelected(res.data);
    router.refresh();
    toast.success(`Inquiry marked as ${status}.`);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this inquiry permanently?")) return;

    const res = await deleteInquiryAction(id);
    if (!res.success) {
      toast.error(res.error || "Failed to delete inquiry.");
      return;
    }

    setInquiries((prev) => prev.filter((item) => item.id !== id));
    if (selected?.id === id) setSelected(null);
    router.refresh();
    toast.success("Inquiry deleted.");
  };

  const handleExportCsv = () => {
    if (filtered.length === 0) {
      toast.info("No messages to export.");
      return;
    }

    const escapeCell = (val: string | null | undefined) => {
      const text = (val ?? "").replace(/"/g, '""');
      return `"${text}"`;
    };

    const headers = [
      "Full Name",
      "Mobile Number",
      "Email",
      "Event Type",
      "Event Date",
      "Event Venue",
      "Status",
      "Read",
      "Submitted At",
      "Message",
    ];

    const rows = filtered.map((i) =>
      [
        escapeCell(i.full_name),
        escapeCell(i.mobile_number),
        escapeCell(i.email),
        escapeCell(i.event_type),
        escapeCell(i.event_date),
        escapeCell(i.event_venue),
        escapeCell(i.status),
        escapeCell(i.is_read ? "Yes" : "No"),
        escapeCell(i.created_at),
        escapeCell(i.message),
      ].join(",")
    );

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mahesh-tone-inquiries-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold text-gray-900">Messages</h1>
            <Badge
              variant={
                realtimeStatus === "subscribed" ? "success" : "secondary"
              }
            >
              {realtimeStatus === "subscribed"
                ? "Realtime Live"
                : realtimeStatus === "connecting"
                ? "Connecting..."
                : "Manual Sync"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Manage customer inquiries from your website contact form or log phone bookings directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          {unreadCount > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleMarkAllRead}
              disabled={markingAll}
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark All Read ({unreadCount})
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Inquiry
          </Button>
        </div>
      </div>

      {errorBanner && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div>
            <p className="font-medium">Database Error Loading Messages</p>
            <p className="mt-0.5 text-xs">{errorBanner}</p>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-gray-500">Total Messages</p>
            <p className="mt-1 text-2xl font-semibold text-gray-900">
              {inquiries.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-gray-500">Unread</p>
            <p className="mt-1 text-2xl font-semibold text-[#6038F5]">
              {unreadCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-gray-500">Contacted</p>
            <p className="mt-1 text-2xl font-semibold text-amber-600">
              {inquiries.filter((i) => i.status === "contacted").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-gray-500">Completed</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-600">
              {inquiries.filter((i) => i.status === "completed").length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Pills & Search */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap gap-2">
              {(["all", ...INQUIRY_STATUSES] as const).map((status) => {
                const count =
                  status === "all"
                    ? inquiries.length
                    : inquiries.filter((i) => i.status === status).length;
                const active = statusFilter === status;

                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                      active
                        ? "border-[#6038F5] bg-[#6038F5] text-white"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {status} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone, venue..."
                className="h-9 w-full pl-9 text-xs sm:w-64"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {paginatedInquiries.length > 0 ? (
            <>
              <div className="divide-y divide-gray-100">
                {paginatedInquiries.map((inq) => {
                const tel = formatPhoneForTel(inq.mobile_number);
                const wa = formatPhoneForWhatsApp(inq.mobile_number);

                return (
                  <div
                    key={inq.id}
                    className={`flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center ${
                      !inq.is_read
                        ? "bg-[#6038F5]/[0.03] -mx-4 px-4 rounded-lg"
                        : ""
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-gray-900">
                          {inq.full_name}
                        </h3>
                        <Badge variant={getStatusVariant(inq.status)}>
                          {inq.status}
                        </Badge>
                        {!inq.is_read && (
                          <span className="text-[11px] font-medium text-[#6038F5]">
                            • Unread
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {inq.mobile_number}
                        </span>
                        {inq.event_type && <span>{inq.event_type}</span>}
                        {inq.event_date && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(inq.event_date)}
                          </span>
                        )}
                        {inq.event_venue && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {inq.event_venue}
                          </span>
                        )}
                      </div>

                      {inq.message && (
                        <p className="line-clamp-1 text-xs text-gray-600">
                          {inq.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-2 text-[11px] text-gray-400">
                        {formatDateTime(inq.created_at)}
                      </span>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleOpenDetails(inq)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleRead(inq)}
                        title={inq.is_read ? "Mark as unread" : "Mark as read"}
                      >
                        {inq.is_read ? (
                          <MailOpen className="h-3.5 w-3.5 text-gray-500" />
                        ) : (
                          <Mail className="h-3.5 w-3.5 text-[#6038F5]" />
                        )}
                      </Button>

                      {tel && (
                        <Button asChild size="sm" variant="outline">
                          <a href={`tel:${tel}`} title="Call customer">
                            <Phone className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      )}

                      {wa && (
                        <Button asChild size="sm" variant="outline">
                          <a
                            href={`https://wa.me/${wa}?text=${encodeURIComponent(
                              `Hello ${inq.full_name}, thank you for contacting Mahesh Tone Photography regarding your ${
                                inq.event_type || "upcoming event"
                              }.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="WhatsApp customer"
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                          </a>
                        </Button>
                      )}

                      <select
                        aria-label={`Change status for ${inq.full_name}`}
                        value={inq.status}
                        onChange={(e) =>
                          handleStatusChange(
                            inq.id,
                            e.target.value as InquiryStatus
                          )
                        }
                        className="h-8 rounded-lg border border-gray-200 bg-white px-2 text-xs capitalize"
                      >
                        {INQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>

                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(inq.id)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
              </div>
              <PaginationControls
                currentPage={safePage}
                totalPages={totalPages}
                totalItems={filtered.length}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            </>
          ) : (
            <div className="py-14 text-center">
              <CardTitle className="text-base text-gray-700">
                No inquiries found
              </CardTitle>
              <CardDescription className="mt-1">
                Customer inquiries submitted on your website appear here in real time, or click &ldquo;Add Inquiry&rdquo; to log a phone booking.
              </CardDescription>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Manual Inquiry Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Customer Inquiry</DialogTitle>
            <DialogDescription>
              Log a phone call, WhatsApp, or studio walk-in inquiry into Supabase.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateInquiry} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Full Name *</Label>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Client full name"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Mobile Number *</Label>
                <Input
                  value={newMobile}
                  onChange={(e) => setNewMobile(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="client@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Event Type</Label>
                <select
                  value={newEventType}
                  onChange={(e) => setNewEventType(e.target.value)}
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm"
                >
                  {EVENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Event Date</Label>
                <Input
                  type="date"
                  value={newEventDate}
                  onChange={(e) => setNewEventDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Event Venue</Label>
                <Input
                  value={newVenue}
                  onChange={(e) => setNewVenue(e.target.value)}
                  placeholder="Satara / Venue name"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Message / Notes</Label>
              <Textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Ceremony details or client requirements..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={creating}>
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Inquiry"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Inquiry Details Modal */}
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{selected?.full_name}</DialogTitle>
            <DialogDescription>
              Submitted on {formatDateTime(selected?.created_at)}
            </DialogDescription>
          </DialogHeader>

          {selected && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-500">Mobile Number</p>
                  <p className="font-medium text-gray-900">
                    {selected.mobile_number}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="font-medium text-gray-900">
                    {selected.email || "Not provided"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Event Type</p>
                  <p className="font-medium text-gray-900">
                    {selected.event_type || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Event Date</p>
                  <p className="font-medium text-gray-900">
                    {formatDate(selected.event_date)}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-500">Event Venue</p>
                  <p className="font-medium text-gray-900">
                    {selected.event_venue || "Not specified"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-500">Message</p>
                <p className="mt-1 whitespace-pre-line rounded-lg border border-gray-200 p-3.5 text-gray-800">
                  {selected.message || "No additional message."}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                <div className="flex flex-wrap gap-2">
                  {formatPhoneForTel(selected.mobile_number) && (
                    <Button asChild size="sm" variant="outline">
                      <a
                        href={`tel:${formatPhoneForTel(
                          selected.mobile_number
                        )}`}
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Call Customer
                      </a>
                    </Button>
                  )}
                  {formatPhoneForWhatsApp(selected.mobile_number) && (
                    <Button asChild size="sm" variant="outline">
                      <a
                        href={`https://wa.me/${formatPhoneForWhatsApp(
                          selected.mobile_number
                        )}?text=${encodeURIComponent(
                          `Hello ${selected.full_name}, thank you for contacting Mahesh Tone Photography regarding your ${
                            selected.event_type || "upcoming event"
                          }.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                        Open WhatsApp
                      </a>
                    </Button>
                  )}
                  {selected.email && (
                    <Button asChild size="sm" variant="outline">
                      <a href={`mailto:${selected.email}`}>
                        <Mail className="h-3.5 w-3.5" />
                        Email
                      </a>
                    </Button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      handleStatusChange(
                        selected.id,
                        e.target.value as InquiryStatus
                      )
                    }
                    className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs capitalize"
                  >
                    {INQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggleRead(selected)}
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    {selected.is_read ? "Mark Unread" : "Mark Read"}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
