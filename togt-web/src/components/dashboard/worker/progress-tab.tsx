"use client";

import { useEffect, useState } from "react";
import { Banknote, Info, Trash2, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RequestStatus, ServiceRequest } from "@/lib/api/types";
import { useDeleteServiceRequest, useRequestHistory, useServiceRequests, useSetRequestAmount, useUpdateRequestStatus } from "@/hooks/useServiceRequests";
import { useChatSocket } from "@/hooks/useChat";
import { DataTable, type Column } from "../shared/data-table";
import { ConfirmDialog } from "../shared/confirm-dialog";
import { PageHeader } from "../shared/page-header";
import { Pagination } from "../shared/pagination";
import { SearchInput } from "../shared/search-input";
import { StatusBadge } from "../shared/status-badge";
import { LoadingSpinner } from "../shared/loading-spinner";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const STATUS_FILTERS: (RequestStatus | "ALL")[] = [
  "ALL",
  "PENDING",
  "ACCEPTED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

const NEXT_STATUSES: RequestStatus[] = ["PENDING", "ACCEPTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

function RequestDetailDialog({
  request,
  open,
  onClose,
}: {
  request: ServiceRequest | null;
  open: boolean;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<RequestStatus>("PENDING");
  const [notes, setNotes] = useState("");
  const [assignToMe, setAssignToMe] = useState(false);
  const [amount, setAmount] = useState("");
  const [amountError, setAmountError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const updateStatus = useUpdateRequestStatus();
  const setAmountMutation = useSetRequestAmount();
  const { data: history, isLoading: historyLoading } = useRequestHistory(request?.id);

  // sync local state when a new request is opened
  useEffect(() => {
    if (request) {
      setStatus(request.status);
      setNotes("");
      setAssignToMe(false);
      setAmount(request.amount != null ? String(request.amount) : "");
      setAmountError(null);
      setError(null);
    }
  }, [request]);

  if (!request) return null;

  const handleSave = async () => {
    setError(null);
    try {
      await updateStatus.mutateAsync({
        id: request.id,
        dto: { status, notes: notes || undefined, assignToMe },
      });
      setNotes("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`${request.serviceType.replace(/_/g, " ")} request`}
      description={`Submitted by ${request.user?.fullName ?? "customer"} · ${new Date(request.createdAt).toLocaleString()}`}
      size="lg"
    >
      <div className="space-y-5">
        {/* Current state */}
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge value={request.status} />
          {request.assignedTo && (
            <span className="text-xs text-gray-500">
              Assigned to <b>{request.assignedTo.fullName}</b>
            </span>
          )}
        </div>

        {/* Submitted data */}
        <div className="rounded-xl border border-gray-100 p-4">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-400">Request details</h3>
          <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            {Object.entries(request.formData ?? {}).map(([key, value]) => (
              <div key={key}>
                <dt className="text-gray-400">{key.replace(/([A-Z])/g, " $1").trim()}</dt>
                <dd className="font-medium text-togt-navy">{String(value)}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 border-t border-gray-50 pt-3 text-sm">
            <span className="text-gray-400">Customer: </span>
            <span className="font-medium">{request.user?.fullName}</span>
            <span className="ml-2 text-gray-400">{request.user?.email}</span>
            {request.user?.phone && <span className="ml-2 text-gray-400">{request.user.phone}</span>}
          </div>
        </div>

        {/* Payment — staff set the price, the customer then sees it and pays */}
        <div className="rounded-xl border border-gray-100 p-4">
          <h3 className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-400">
            <Banknote className="h-4 w-4 text-togt-orange" /> Payment
          </h3>
          <div className="mb-3 flex items-center gap-2">
            <StatusBadge value={request.paymentStatus} />
            {request.amount != null ? (
              <span className="text-sm font-semibold text-togt-navy">
                {request.amount.toLocaleString()} {request.currency ?? "ETB"}
              </span>
            ) : (
              <span className="text-sm text-gray-400">No amount set yet</span>
            )}
          </div>
          {request.paymentStatus === "UNPAID" && (
            <>
              <div className="flex items-end gap-2">
                <div className="w-44">
                  <Label htmlFor="amount">Amount ({request.currency ?? "ETB"})</Label>
                  <input
                    id="amount"
                    type="number"
                    min="1"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 4500"
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                  />
                </div>
                <Button
                  variant="outline"
                  disabled={setAmountMutation.isPending || !amount || Number(amount) <= 0}
                  onClick={async () => {
                    setAmountError(null);
                    try {
                      await setAmountMutation.mutateAsync({ id: request.id, amount: Number(amount) });
                      onClose();
                    } catch (err) {
                      setAmountError(err instanceof Error ? err.message : "Failed to set amount");
                    }
                  }}
                >
                  {setAmountMutation.isPending ? "Saving..." : request.amount == null ? "Set amount & notify customer" : "Update amount"}
                </Button>
              </div>
              <p className="mt-2 flex items-start gap-1 text-[11px] text-gray-400">
                <Info className="mt-0.5 h-3 w-3 shrink-0" />
                The customer cannot set or change the price. Once saved, they see the amount in their app and can pay.
              </p>
              {amountError && <p className="mt-1 text-sm text-red-600">{amountError}</p>}
            </>
          )}
        </div>

        {/* Status update */}
        <div className="rounded-xl border border-gray-100 p-4">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-400">Update status</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="status">New status</Label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as RequestStatus)}
                className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              >
                {NEXT_STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm text-togt-navy">
                <input
                  type="checkbox"
                  checked={assignToMe}
                  onChange={(e) => setAssignToMe(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                Assign to me
              </label>
            </div>
          </div>
          <div className="mt-3">
            <Label htmlFor="notes">Progress note</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Optional note logged to the history..."
            />
          </div>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          <div className="mt-3">
            <Button
              onClick={handleSave}
              disabled={updateStatus.isPending}
              className="bg-togt-blue text-white hover:bg-togt-blue/90"
            >
              {updateStatus.isPending ? "Saving..." : "Save status update"}
            </Button>
          </div>
        </div>

        {/* History timeline */}
        <div>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-400">History</h3>
          {historyLoading ? (
            <LoadingSpinner />
          ) : !history || history.length === 0 ? (
            <p className="text-sm text-gray-400">No status changes recorded yet.</p>
          ) : (
            <ol className="relative space-y-4 border-l-2 border-gray-100 pl-5">
              {history.map((h) => (
                <li key={h.id} className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-togt-orange shadow" />
                  <div className="text-sm">
                    <span className="font-semibold text-togt-navy">{h.changedBy?.fullName ?? "System"}</span>
                    <span className="text-gray-500"> changed status </span>
                    <StatusBadge value={h.statusFrom} /> <span className="text-gray-400">→</span>{" "}
                    <StatusBadge value={h.statusTo} />
                  </div>
                  {h.notes && <p className="mt-0.5 text-xs text-gray-500">“{h.notes}”</p>}
                  <p className="mt-0.5 text-[11px] text-gray-400">{new Date(h.createdAt).toLocaleString()}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </Dialog>
  );
}

export function ProgressTab({ admin = false }: { admin?: boolean }) {
  useChatSocket();
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ServiceRequest | null>(null);
  const [toDelete, setToDelete] = useState<ServiceRequest | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const deleteRequest = useDeleteServiceRequest();

  const { data, isLoading } = useServiceRequests({
    status: statusFilter === "ALL" ? undefined : statusFilter,
    search: search || undefined,
    page,
    limit: 15,
  });

  const summary = data?.summary;
  const activeFilterLabel = statusFilter === "ALL" ? "All statuses" : statusFilter.replace(/_/g, " ").toLowerCase();
  const otherCurrencies = (summary?.byCurrency ?? []).filter((row) => row.currency !== "ETB" && row.total > 0);

  const columns: Column<ServiceRequest>[] = [
    { key: "user", label: "Customer", render: (r) => <span className="font-semibold">{r.user?.fullName ?? "—"}</span> },
    { key: "serviceType", label: "Service", render: (r) => r.serviceType.replace(/_/g, " ") },
    { key: "status", label: "Status", render: (r) => <StatusBadge value={r.status} /> },
    { key: "payment", label: "Payment", render: (r) => <div><StatusBadge value={r.paymentStatus} />{r.amount ? <p className="mt-1 text-xs text-gray-500">{r.amount.toLocaleString()} {r.currency}</p> : null}</div> },
    { key: "assignedTo", label: "Assigned to", render: (r) => r.assignedTo?.fullName ?? "—" },
    { key: "createdAt", label: "Created", render: (r) => new Date(r.createdAt).toLocaleDateString() },
    { key: "updatedAt", label: "Updated", render: (r) => new Date(r.updatedAt).toLocaleDateString() },
  ];

  if (admin) {
    columns.push({
      key: "delete",
      label: "Delete",
      className: "w-16 text-center",
      render: (r) => (
        <button
          type="button"
          title="Delete progress record"
          aria-label={`Delete ${r.user?.fullName ?? "request"}`}
          onClick={(event) => {
            event.stopPropagation();
            setDeleteError(null);
            setToDelete(r);
          }}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    });
  }

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleteError(null);
    try {
      await deleteRequest.mutateAsync(toDelete.id);
      if (selected?.id === toDelete.id) setSelected(null);
      if (page > 1 && (data?.data.length ?? 0) <= 1) setPage((current) => Math.max(1, current - 1));
      setToDelete(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Failed to delete this record");
    }
  };

  return (
    <div>
      <PageHeader
        title="Progress"
        description={admin
          ? "Track every service request — filter by status to see customers and revenue"
          : "Track and update service requests — every change is logged"}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setPage(1); }}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
              statusFilter === s
                ? "bg-togt-navy text-white"
                : "bg-white text-gray-500 border border-gray-200 hover:border-togt-navy/30",
            )}
          >
            {s === "ALL" ? "All" : s.replace(/_/g, " ")}
          </button>
        ))}
        <div className="ml-auto w-full sm:w-64">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search customer..." />
        </div>
      </div>

      {admin && summary && (
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-400">
              <Users className="h-4 w-4 text-togt-blue" />
              Customers
            </div>
            <p className="mt-1 text-2xl font-bold text-togt-navy">{summary.customers.toLocaleString()}</p>
            <p className="text-xs text-gray-400">
              {summary.requests.toLocaleString()} request{summary.requests === 1 ? "" : "s"}
              {search ? ` · matching “${search}”` : ""}
            </p>
          </div>
          <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-400">
              <Banknote className="h-4 w-4 text-togt-orange" />
              Total amount
            </div>
            <p className="mt-1 text-2xl font-bold text-togt-navy">
              {summary.totalAmount.toLocaleString()} <span className="text-sm font-semibold text-gray-400">ETB</span>
            </p>
            <p className="text-xs text-gray-400">
              {activeFilterLabel}
              {otherCurrencies.length > 0
                ? ` · ${otherCurrencies.map((row) => `${row.total.toLocaleString()} ${row.currency}`).join(" · ")}`
                : ""}
            </p>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <DataTable<ServiceRequest>
          isLoading={isLoading}
          rows={data?.data ?? []}
          emptyTitle="No requests"
          emptyDescription="No service requests match this filter."
          onRowClick={setSelected}
          columns={columns}
        />
        {data && (
          <div className="px-3 pb-3">
            <Pagination page={data.page} limit={data.limit} total={data.total} onPageChange={setPage} />
          </div>
        )}
      </div>

      <RequestDetailDialog
        request={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
      />

      {admin && (
        <ConfirmDialog
          open={!!toDelete}
          onClose={() => {
            if (deleteRequest.isPending) return;
            setToDelete(null);
            setDeleteError(null);
          }}
          onConfirm={handleDelete}
          title="Delete progress record?"
          description={
            deleteError
              ? `Could not delete: ${deleteError}`
              : toDelete
                ? `This permanently removes ${toDelete.user?.fullName ?? "this customer"}'s ${toDelete.serviceType.replace(/_/g, " ").toLowerCase()} request and its progress history. This cannot be undone.`
                : undefined
          }
          confirmLabel="Delete"
          destructive
          isPending={deleteRequest.isPending}
        />
      )}
    </div>
  );
}
