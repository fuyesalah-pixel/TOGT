"use client";

import { useMemo, useRef, useState } from "react";
import { Link2, Phone, Paperclip, Plus, Trash2, IdCard, Download, Printer, Settings2 } from "lucide-react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/providers";
import { PageHeader } from "@/components/dashboard/shared/page-header";
import { SearchInput } from "@/components/dashboard/shared/search-input";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { Pagination } from "@/components/dashboard/shared/pagination";
import { ConfirmDialog } from "@/components/dashboard/shared/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { uploadFile } from "@/lib/api/uploads";
import {
  useCallRecordMutations,
  useCallRecords,
  useUsedTeamNumbers,
} from "@/hooks/useCallRecords";
import type {
  CallRecord,
  CallRecordHistory,
  CallRecordPayload,
  EmergencyContact,
  Group,
  PaymentStatus,
} from "@/lib/api/types";
import { CallRecordIdCard } from "./call-record-id-card";
import { listCallRecords } from "@/lib/api/callRecords";
import { getGroupByTeam, updateGroup } from "@/lib/api/groups";

const PAGE_SIZE = 20;
const CURRENCIES = ["ETB", "USD"] as const;

const TEAM_NUMBERS = Array.from({ length: 100 }, (_, i) => `A${i + 1}`);

type FormState = {
  teamNumber: string;
  name: string;
  fatherName: string;
  phone: string;
  email: string;
  paidAmount: string;
  remainingAmount: string;
  currency: string;
  paymentStatus: PaymentStatus | "";
  flightDate: string;
  additionalInfo: string;
  passportFileUrl: string;
  otherFileUrl: string;
  idImageUrl: string;
};

const EMPTY_FORM: FormState = {
  teamNumber: "",
  name: "",
  fatherName: "",
  phone: "",
  email: "",
  paidAmount: "",
  remainingAmount: "",
  currency: "ETB",
  paymentStatus: "",
  flightDate: "",
  additionalInfo: "",
  passportFileUrl: "",
  otherFileUrl: "",
  idImageUrl: "",
};

function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatShortDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function humanizeField(field: string) {
  return (
    field
      .replace(/([A-Z])/g, " $1")
      .replace(/^_/, "")
      .replace(/\b\w/g, (ch) => ch.toUpperCase())
      .trim() || field
  );
}

function HistoryList({ history }: { history?: CallRecordHistory[] | null }) {
  if (!history || history.length === 0) {
    return <p className="py-6 text-center text-sm text-gray-400">No changes yet.</p>;
  }
  return (
    <ol className="space-y-3">
      {history.map((entry) => {
        const isCreate = entry.field === "created";
        return (
          <li key={entry.id} className="rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="font-semibold text-togt-navy">
                {isCreate ? "Created" : humanizeField(entry.field)}
              </span>
              <span className="text-xs text-gray-500">
                {entry.changedByName} · {formatDate(entry.createdAt)}
              </span>
            </div>
            {entry.note ? (
              <p className="mt-1 text-gray-600">{entry.note}</p>
            ) : (
              <p className="mt-1 text-gray-600">
                <span className="text-gray-400">{entry.fromValue || "—"}</span>
                <span className="mx-1 text-gray-300">→</span>
                <span className="font-medium text-togt-navy">{entry.toValue}</span>
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function FileField({
  label,
  value,
  disabled,
  onChange,
  accept,
}: {
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (url: string) => void;
  accept?: string;
}) {
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadFile(file, "misc");
      onChange(url);
      showToast({ title: "File uploaded", message: "Attached successfully." });
    } catch (error) {
      showToast({
        title: "Upload failed",
        message: error instanceof Error ? error.message : "Could not upload the image.",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-1 flex items-center gap-2">
        <Input
          type="file"
          accept={accept ?? "image/jpeg,image/png,image/gif,image/webp,application/pdf"}
          disabled={disabled || uploading}
          onChange={(e) => void handleUpload(e.target.files?.[0])}
          className="h-8 cursor-pointer text-sm"
        />
        {uploading && <span className="text-xs text-gray-400">Uploading…</span>}
      </div>
      {value && (
        <div className="mt-1.5 flex items-center gap-3">
          {accept?.includes("image") && <img src={value} alt="Uploaded preview" className="h-12 w-12 rounded-full border-2 border-togt-orange object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} />}
          <a
            href={value}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-togt-blue hover:underline"
          >
            <Paperclip className="h-3 w-3" /> View attached file
          </a>
        </div>
      )}
    </div>
  );
}

function PaymentStatusDisplay({ value }: { value?: PaymentStatus | null }) {
  if (!value) return <span className="text-gray-400">—</span>;
  if (value === "PAID") return <span className="inline-flex items-center rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">Paid</span>;
  if (value === "UNPAID") return <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">Unpaid</span>;
  if (value === "REFUNDED") return <span className="inline-flex items-center rounded-full bg-yellow-50 px-2.5 py-0.5 text-xs font-medium text-yellow-700">Refunded</span>;
  return <span className="text-gray-400">—</span>;
}

/**
 * Fetch an image client-side and convert it to a data URL so html2canvas can
 * embed it in exports. Cross-origin R2 responses without CORS headers taint
 * the canvas and silently drop the customer photo from printed/exported ID
 * cards, so remote images are fetched through our same-origin image proxy
 * first (which always serves permissive CORS headers).
 */
async function toDataUrl(url: string): Promise<string> {
  try {
    const isRemote = /^https?:\/\//i.test(url);
    const target = isRemote && !url.startsWith(window.location.origin)
      ? `/media-proxy?url=${encodeURIComponent(url)}`
      : url;
    const response = await fetch(target, { cache: "force-cache" });
    if (!response.ok) return url;
    const blob = await response.blob();
    if (!blob.type.startsWith("image/")) return url;
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : url);
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url; // fall back to the original <img> behavior
  }
}

export function CallTrackerTab({}: { staff?: boolean }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === "ADMIN";

  const [search, setSearch] = useState("");
  const [teamFilter, setTeamFilter] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [idCardRecord, setIdCardRecord] = useState<CallRecord | null>(null);
  const [bulkExporting, setBulkExporting] = useState(false);
  const idCardRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);

  const filters = useMemo(
    () => ({
      search: search || undefined,
      teamNumber: teamFilter || undefined,
      paymentStatus: (paymentStatus || undefined) as PaymentStatus | undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [search, teamFilter, paymentStatus, page],
  );

  const { data, isLoading, isError, error, refetch } = useCallRecords(filters);
  const { createCallRecord, updateCallRecord, deleteCallRecord } = useCallRecordMutations();
  const usedTeamNumbersQuery = useUsedTeamNumbers();

  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<CallRecord | null>(null);
  const [deleting, setDeleting] = useState<CallRecord | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  // Team verification / group settings (per team number)
  const [teamSettingsOpen, setTeamSettingsOpen] = useState(false);
  const [teamSettingsLoading, setTeamSettingsLoading] = useState(false);
  const [teamSettingsSaving, setTeamSettingsSaving] = useState(false);
  const [teamSettingsError, setTeamSettingsError] = useState("");
  const [teamGroup, setTeamGroup] = useState<Group | null>(null);
  const [teamName, setTeamName] = useState("");
  const [verificationMessage, setVerificationMessage] = useState("");
  const [verificationPhones, setVerificationPhones] = useState("");
  const [verificationEmail, setVerificationEmail] = useState("");
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);

  const records = data?.data ?? [];
  const total = data?.total ?? 0;
  const usedTeamNumbers = new Set(usedTeamNumbersQuery.data?.used ?? []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setFormError("");
    setCreateOpen(true);
  };

  const openEdit = (record: CallRecord) => {
    setEditing(record);
    setForm({
      teamNumber: record.teamNumber,
      name: record.name,
      fatherName: record.fatherName ?? "",
      phone: record.phone,
      email: record.email ?? "",
      paidAmount: record.paidAmount != null ? String(record.paidAmount) : "",
      remainingAmount: record.remainingAmount != null ? String(record.remainingAmount) : "",
      currency: record.currency || "ETB",
      paymentStatus: (record.paymentStatus as PaymentStatus) ?? "",
      flightDate: record.flightDate ? record.flightDate.slice(0, 10) : "",
      additionalInfo: record.additionalInfo ?? "",
      passportFileUrl: record.passportFileUrl ?? "",
      otherFileUrl: record.otherFileUrl ?? "",
      idImageUrl: record.idImageUrl ?? "",
    });
    setFormError("");
  };

  const openTeamSettings = async () => {
    if (!teamFilter) {
      showToast({ title: "Select a team", message: "Choose a team number first to edit its details." });
      return;
    }
    setTeamSettingsOpen(true);
    setTeamSettingsLoading(true);
    setTeamSettingsError("");
    try {
      const group = await getGroupByTeam(teamFilter);
      setTeamGroup(group);
      setTeamName(group.name || `Team ${teamFilter}`);
      setVerificationMessage(group.verificationMessage ?? "Please contact us for any information");
      setVerificationPhones((group.verificationPhones && group.verificationPhones.length ? group.verificationPhones : ["+251 99 797 9741", "+251 99 797 9740"]).join(", "));
      setVerificationEmail(group.verificationEmail ?? "info@togttrading.com");
      const contacts = Array.isArray(group.emergencyContacts) && group.emergencyContacts.length
        ? group.emergencyContacts.map((c) => ({ name: c.name ?? "", city: c.city ?? "", phone: c.phone ?? "" }))
        : [
            { name: "Usman Bin Affan Hotel", city: "Madinah", phone: "+966 14 815 7717" },
            { name: "Abraj Al Misk Hotel", city: "Makkah", phone: "+966 55 986 7218" },
          ];
      setEmergencyContacts(contacts);
    } catch (err) {
      setTeamSettingsError(err instanceof Error ? err.message : "Failed to load team settings.");
    } finally {
      setTeamSettingsLoading(false);
    }
  };

  const saveTeamSettings = async () => {
    if (!teamGroup) return;
    const name = teamName.trim();
    if (!name) { setTeamSettingsError("Group name is required."); return; }
    // Keep the team number visible in the name to avoid confusion.
    const normalizedTeam = (teamGroup.teamNumber || teamFilter || "").toUpperCase();
    const nameHasTeam = normalizedTeam && name.toUpperCase().includes(normalizedTeam);
    const finalName = nameHasTeam ? name : `${normalizedTeam} ${name}`.trim();

    const phones = verificationPhones.split(",").map((p) => p.trim()).filter(Boolean);
    const contacts = emergencyContacts
      .map((c) => ({ name: c.name.trim(), city: c.city?.trim() || undefined, phone: c.phone.trim() }))
      .filter((c) => c.name && c.phone);

    setTeamSettingsSaving(true);
    setTeamSettingsError("");
    try {
      const updated = await updateGroup(teamGroup.id, {
        name: finalName,
        verificationMessage: verificationMessage.trim(),
        verificationPhones: phones,
        verificationEmail: verificationEmail.trim(),
        emergencyContacts: contacts,
      });
      setTeamGroup(updated);
      setTeamName(updated.name);
      showToast({ title: "Team settings saved", message: `Verification details for ${normalizedTeam || "team"} were updated.` });
      setTeamSettingsOpen(false);
    } catch (err) {
      setTeamSettingsError(err instanceof Error ? err.message : "Failed to save team settings.");
    } finally {
      setTeamSettingsSaving(false);
    }
  };

  const buildPayload = (): CallRecordPayload | null => {
    if (!form.teamNumber) {
      setFormError("Team number is required.");
      return null;
    }
    if (!form.name.trim() || !form.phone.trim()) {
      setFormError("Name and Phone are required.");
      return null;
    }
    const email = form.email.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Email must be a valid email address.");
      return null;
    }
    const paid = form.paidAmount ? Number(form.paidAmount) : undefined;
    const remaining = form.remainingAmount ? Number(form.remainingAmount) : undefined;
    if (paid !== undefined && (Number.isNaN(paid) || paid < 0)) {
      setFormError("Paid amount must be a valid number.");
      return null;
    }
    if (remaining !== undefined && (Number.isNaN(remaining) || remaining < 0)) {
      setFormError("Remaining amount must be a valid number.");
      return null;
    }
    return {
      name: form.name.trim(),
      teamNumber: form.teamNumber,
      fatherName: form.fatherName.trim() || undefined,
      phone: form.phone.trim(),
      email: email || undefined,
      paidAmount: paid,
      remainingAmount: remaining,
      totalAmount: (paid ?? 0) + (remaining ?? 0),
      currency: form.currency,
      paymentStatus: form.paymentStatus || undefined,
      flightDate: form.flightDate || undefined,
      additionalInfo: form.additionalInfo.trim() || undefined,
      passportFileUrl: form.passportFileUrl || undefined,
      otherFileUrl: form.otherFileUrl || undefined,
      idImageUrl: form.idImageUrl || undefined,
    };
  };

  const handleCreate = () => {
    const payload = buildPayload();
    if (!payload) return;
    createCallRecord.mutate(payload, {
      onSuccess: () => {
        setCreateOpen(false);
        showToast({ title: "Call record created", message: `Team ${payload.teamNumber} record was saved.` });
      },
      onError: (err) => {
        setFormError(err instanceof Error ? err.message : "Failed to create record.");
      },
    });
  };

  const handleEdit = () => {
    if (!editing) return;
    const payload = buildPayload();
    if (!payload) return;
    updateCallRecord.mutate(
      { id: editing.id, payload },
      {
        onSuccess: () => {
          setEditing(null);
          showToast({ title: "Record updated", message: "Changes saved." });
        },
        onError: (err) => {
          setFormError(err instanceof Error ? err.message : "Failed to update record.");
        },
      },
    );
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteCallRecord.mutate(deleting.id, {
      onSuccess: () => {
        showToast({ title: "Record deleted", message: `${deleting.name}'s record was removed.` });
        setDeleting(null);
      },
      onError: (err) => {
        showToast({ title: "Delete failed", message: err instanceof Error ? err.message : "Try again." });
        setDeleting(null);
      },
    });
  };

  const isSaving = createCallRecord.isPending || updateCallRecord.isPending;
  const captureIdCard = async () => {
    const source = document.getElementById("id-card-master");
    if (!source) return null;
    const bounds = source.getBoundingClientRect();
    if (bounds.width < 1 || bounds.height < 1) return null;
    const photo = source.querySelector<HTMLImageElement>("img[data-export-photo]");
    const originalPhotoUrl = photo?.src;
    try {
      if (photo && originalPhotoUrl && !originalPhotoUrl.startsWith("data:")) {
        // Convert the customer photo to a data URL (via the same-origin proxy
        // for remote R2 images) so html2canvas never taints the canvas —
        // otherwise single print, PDF and PNG exports render WITHOUT the photo.
        const dataUrl = await toDataUrl(originalPhotoUrl);
        if (dataUrl !== originalPhotoUrl) photo.src = dataUrl;
      }
      // Wait for every <img> inside the card to be fully loaded (decode + paint
      // ready). This is the fix for the bulk print missing photos: after the
      // src swap above the browser may still be loading/decoding, and
      // html2canvas draws a blank otherwise.
      await Promise.all(
        Array.from(source.querySelectorAll("img")).map((image) => {
          if (image.complete && image.naturalWidth > 0) return Promise.resolve();
          return new Promise<void>((resolve) => {
            const done = () => resolve();
            image.addEventListener("load", done, { once: true });
            image.addEventListener("error", done, { once: true });
            // Failsafe: never hang the export if an image stalls.
            window.setTimeout(done, 4000);
          });
        }),
      );
      // Give the browser one frame to paint the swapped images before capture.
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
      if (document.fonts?.ready) await document.fonts.ready;
      return await html2canvas(source, { width: 360, height: 560, scale: 3, backgroundColor: "#ffffff", useCORS: true, allowTaint: false, logging: false });
    } finally {
      if (photo && originalPhotoUrl && photo.src !== originalPhotoUrl) photo.src = originalPhotoUrl;
    }
  };

  const waitForMaster = async (recordId: string) => {
    for (let attempt = 0; attempt < 80; attempt += 1) {
      const master = document.getElementById("id-card-master");
      if (master?.dataset.recordId === recordId && master.querySelector('img[alt="Scan to verify this ID"]')) return;
      await new Promise((resolve) => window.setTimeout(resolve, 50));
    }
    throw new Error("ID card was not ready for export.");
  };

  const downloadPdf = async () => {
    if (!idCardRecord) return;
    setBulkExporting(true);
    try {
      const canvas = await captureIdCard();
      if (!canvas) throw new Error("ID card was not ready for export.");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 10, 10, 60, 60 * (560 / 360));
      pdf.save(`TOGT-ID-${idCardRecord.teamNumber}.pdf`);
    } catch (cause) {
      showToast({ title: "Export failed", message: cause instanceof Error ? cause.message : "Please try again." });
    } finally {
      setBulkExporting(false);
    }
  };

  const bulkPrint = async () => {
    if (!teamFilter) { showToast({ title: "Select a team", message: "Choose a team number before bulk printing." }); return; }
    setBulkExporting(true);
    try {
      const result = await listCallRecords({ teamNumber: teamFilter, page: 1, limit: 100 });
      if (!result.data.length) { showToast({ title: "No records", message: `No records found for team ${teamFilter}.` }); return; }
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const cardWidth = 58; const cardHeight = cardWidth * (560 / 360); const gap = 5; const marginX = 10; const marginY = 3;
      let captured = 0;
      for (let index = 0; index < result.data.length; index += 1) {
        const record = result.data[index];
        let dataUrl = "";
        try {
          setIdCardRecord(record);
          await waitForMaster(record.id);
          const canvas = await captureIdCard();
          // toDataURL must stay inside this try: a tainted canvas throws
          // SecurityError, and letting it escape produced blank PDF pages.
          if (canvas && canvas.width > 1 && canvas.height > 1) dataUrl = canvas.toDataURL("image/png");
        } catch {
          continue;
        }
        if (!dataUrl) continue;
        if (captured > 0 && captured % 9 === 0) pdf.addPage();
        const slot = captured % 9;
        captured += 1;
        const x = marginX + (slot % 3) * (cardWidth + gap);
        const y = marginY + Math.floor(slot / 3) * (cardHeight + gap);
        pdf.addImage(dataUrl, "PNG", x, y, cardWidth, cardHeight);
      }
      if (captured === 0) {
        showToast({ title: "Bulk export failed", message: "No ID cards could be captured. Reopen a record once, then try again." });
        return;
      }
      pdf.save(`TOGT-Team-${teamFilter}.pdf`);
    } catch (cause) {
      showToast({ title: "Bulk export failed", message: cause instanceof Error ? cause.message : "Please try again." });
    } finally {
      setBulkExporting(false);
      setIdCardRecord(null);
    }
  };

  const printIdCard = () => {
    document.body.classList.add("print-id-mode");
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => document.body.classList.remove("print-id-mode"), 500);
    }, 50);
  };

  // Single-print button that produces the SAME card size as bulk print:
  // a 58mm × 90.4mm card, one per A4 page, captured at print resolution.
  const printIdCardBulkSize = async () => {
    if (!idCardRecord) return;
    setBulkExporting(true);
    try {
      await waitForMaster(idCardRecord.id);
      const canvas = await captureIdCard();
      if (!canvas) throw new Error("ID card was not ready for printing.");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const cardWidth = 58; // mm — identical to bulk print grid
      const cardHeight = cardWidth * (560 / 360); // ≈ 90.2mm
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 10, 10, cardWidth, cardHeight);
      pdf.autoPrint();
      pdf.save(`TOGT-ID-${idCardRecord.teamNumber}.pdf`);
    } catch (cause) {
      showToast({ title: "Print failed", message: cause instanceof Error ? cause.message : "Please try again." });
    } finally {
      setBulkExporting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Call Tracker"
        description="Track customer call records, payments, and files."
        actions={
          <Button onClick={openCreate} className="bg-togt-orange text-white hover:bg-togt-orange/90">
            <Plus className="h-4 w-4" /> Add Call Record
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="min-w-56 flex-1">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search name, phone, team..." />
        </div>
        <select
          value={teamFilter}
          onChange={(e) => { setTeamFilter(e.target.value); setPage(1); }}
          className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm"
        >
          <option value="">All Teams</option>
          {TEAM_NUMBERS.map((t) => (
            <option key={t} value={t}>{t}{usedTeamNumbers.has(t) ? "" : " (empty)"}</option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => { setPaymentStatus(e.target.value); setPage(1); }}
          className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="PAID">Paid</option>
          <option value="UNPAID">Unpaid</option>
          <option value="REFUNDED">Refunded</option>
        </select>
        <Button variant="outline" size="sm" disabled={!teamFilter || bulkExporting} onClick={() => void bulkPrint()}>
          {bulkExporting ? "Preparing…" : "Bulk Print"}
        </Button>
        <Button variant="outline" size="sm" disabled={!teamFilter} onClick={() => void openTeamSettings()}>
          <Settings2 className="h-4 w-4" /> Team Settings
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
          <p className="font-semibold text-red-700">Could not load call records.</p>
          <p className="mt-1 text-sm text-red-600">{error instanceof Error ? error.message : "Please try again."}</p>
          <Button variant="outline" className="mt-4" onClick={() => void refetch()}>Retry</Button>
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
          <EmptyState title="No call records yet" description="Add a call record using the button above." />
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <th className="px-4 py-3">Team</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Flight Date</th>
                    <th className="px-4 py-3 text-right">Paid</th>
                    <th className="px-4 py-3 text-right">Remaining</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">ID Card</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr
                      key={record.id}
                      onClick={() => openEdit(record)}
                      className="cursor-pointer border-b border-gray-50 transition-colors last:border-0 hover:bg-togt-blue/5"
                    >
                      <td className="px-4 py-3 font-bold text-togt-blue">{record.teamNumber}</td>
                      <td className="px-4 py-3 font-medium text-togt-navy">
                        {record.name}
                        {record.email && <p className="text-xs font-normal text-gray-400">{record.email}</p>}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{record.phone}</td>
                      <td className="px-4 py-3 text-gray-600">{formatShortDate(record.flightDate)}</td>
                      <td className="px-4 py-3 text-right text-gray-600">
                        {record.paidAmount != null ? `${record.paidAmount.toLocaleString()} ${record.currency}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600">
                        {record.remainingAmount != null ? `${record.remainingAmount.toLocaleString()} ${record.currency}` : "—"}
                      </td>
                      <td className="px-4 py-3"><PaymentStatusDisplay value={record.paymentStatus} /></td>
                      <td className="px-4 py-3"><Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setIdCardRecord(record); }}><IdCard className="h-4 w-4" /> Generate ID</Button></td>
                      <td className="px-4 py-3 text-xs text-gray-500">{formatDate(record.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); openEdit(record); }}>View</Button>
                          {isAdmin && (
                            <Button variant="ghost" size="icon-sm" onClick={(e) => { e.stopPropagation(); setDeleting(record); }} aria-label="Delete">
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {records.map((record) => (
              <button
                key={record.id}
                onClick={() => openEdit(record)}
                className="w-full rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-togt-blue">{record.teamNumber}</span>
                  <PaymentStatusDisplay value={record.paymentStatus} />
                </div>
                <p className="mt-2 font-semibold text-togt-navy">{record.name}</p>
                <p className="mt-0.5 flex items-center gap-1 text-sm text-gray-500"><Phone className="h-3 w-3" />{record.phone}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                  <span>Flight: {formatShortDate(record.flightDate)}</span>
                  {record.paidAmount != null && (
                    <>
                      <span className="text-gray-300">•</span>
                      <span className="text-green-600">Paid: {record.paidAmount.toLocaleString()} {record.currency}</span>
                    </>
                  )}
                  {record.remainingAmount != null && (
                    <>
                      <span className="text-gray-300">•</span>
                      <span className="text-red-600">Due: {record.remainingAmount.toLocaleString()} {record.currency}</span>
                    </>
                  )}
                </div>
              </button>
            ))}
          </div>

          <Pagination page={page} limit={PAGE_SIZE} total={total} onPageChange={setPage} />
        </>
      )}

      {/* Create dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} title="Add Call Record" description="New call record" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Team Number *</Label>
              <select
                value={form.teamNumber}
                onChange={(e) => setForm({ ...form, teamNumber: e.target.value })}
                className="mt-1 h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              >
                <option value="">Select team number</option>
                {TEAM_NUMBERS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Parent/Guardian</Label>
              <Input value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Phone *</Label>
              <Input inputMode="numeric" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1" placeholder="customer@email.com — saved as a user" />
            </div>
            <div>
              <Label>Paid Amount</Label>
              <Input inputMode="decimal" value={form.paidAmount} onChange={(e) => setForm({ ...form, paidAmount: e.target.value })} className="mt-1" placeholder="0" />
            </div>
            <div>
              <Label>Remaining Amount</Label>
              <Input inputMode="decimal" value={form.remainingAmount} onChange={(e) => setForm({ ...form, remainingAmount: e.target.value })} className="mt-1" placeholder="0" />
            </div>
            <div>
              <Label>Currency</Label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="mt-1 h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              >
                {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <Label>Payment Status</Label>
              <select
                value={form.paymentStatus}
                onChange={(e) => setForm({ ...form, paymentStatus: e.target.value as PaymentStatus | "" })}
                className="mt-1 h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              >
                <option value="">Not set</option>
                <option value="PAID">Paid</option>
                <option value="UNPAID">Unpaid</option>
                <option value="REFUNDED">Refunded</option>
              </select>
            </div>
            <div>
              <Label>Flight Date</Label>
              <Input
                type="date"
                value={form.flightDate}
                onChange={(e) => setForm({ ...form, flightDate: e.target.value })}
                className="mt-1"
              />
            </div>
            <div className="sm:col-span-2">
              <FileField label="Passport Image (Optional)" value={form.passportFileUrl} onChange={(url) => setForm({ ...form, passportFileUrl: url })} />
            </div>
            <div className="sm:col-span-2">
              <FileField label="Other File (Optional)" value={form.otherFileUrl} onChange={(url) => setForm({ ...form, otherFileUrl: url })} />
            </div>
            <div className="sm:col-span-2">
              <FileField label="ID Image (Optional)" value={form.idImageUrl} accept="image/jpeg,image/png,image/webp" onChange={(url) => setForm({ ...form, idImageUrl: url })} />
            </div>
            <div className="sm:col-span-2">
              <Label>Additional Info</Label>
              <Textarea rows={3} value={form.additionalInfo} onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })} className="mt-1" />
            </div>
          </div>
          {formError && <p className="text-sm text-red-600">{formError}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)} disabled={isSaving}>Cancel</Button>
            <Button onClick={handleCreate} disabled={isSaving} className="bg-togt-blue text-white hover:bg-togt-blue/90">
              {isSaving ? "Saving…" : "Save Record"}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Edit / View dialog */}
      <AnimatePresence>
        {editing && (
          <Dialog open onClose={() => setEditing(null)} title={`${editing.name} · ${editing.teamNumber}`} description={`Created ${formatDate(editing.createdAt)}${editing.updatedBy ? ` · Updated ${formatDate(editing.updatedAt)}` : ""}`} size="xl">
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label>Team Number</Label>
                  <select value={form.teamNumber} onChange={(e) => setForm({ ...form, teamNumber: e.target.value })} className="mt-1 h-8 w-full rounded-lg border border-input bg-background px-2.5 font-mono text-sm">
                    {TEAM_NUMBERS.map((team) => <option key={team} value={team}>{team}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Name</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1"
                    placeholder="customer@email.com — saved as a user"
                  />
                </div>
                <div>
                  <Label>Parent/Guardian</Label>
                  <Input value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label>Paid Amount</Label>
                  <Input inputMode="decimal" value={form.paidAmount} onChange={(e) => setForm({ ...form, paidAmount: e.target.value })} className="mt-1" placeholder="0" />
                </div>
                <div>
                  <Label>Remaining Amount</Label>
                  <Input inputMode="decimal" value={form.remainingAmount} onChange={(e) => setForm({ ...form, remainingAmount: e.target.value })} className="mt-1" placeholder="0" />
                </div>
                <div>
                  <Label>Currency</Label>
                  <select
                    value={form.currency}
                    onChange={(e) => setForm({ ...form, currency: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                  >
                    {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Payment Status</Label>
                  <select
                    value={form.paymentStatus}
                    onChange={(e) => setForm({ ...form, paymentStatus: e.target.value as PaymentStatus | "" })}
                    className="mt-1 h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                  >
                    <option value="">Not set</option>
                    <option value="PAID">Paid</option>
                    <option value="UNPAID">Unpaid</option>
                    <option value="REFUNDED">Refunded</option>
                  </select>
                </div>
                <div>
                  <Label>Flight Date</Label>
                  <Input
                    type="date"
                    value={form.flightDate}
                    onChange={(e) => setForm({ ...form, flightDate: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Additional Info</Label>
                  <Input value={form.additionalInfo} onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })} className="mt-1" />
                </div>
                <div className="sm:col-span-2">
                  <FileField label="Passport Image" value={form.passportFileUrl} onChange={(url) => setForm({ ...form, passportFileUrl: url })} />
                </div>
                <div className="sm:col-span-2">
                  <FileField label="Other File" value={form.otherFileUrl} onChange={(url) => setForm({ ...form, otherFileUrl: url })} />
                </div>
                <div className="sm:col-span-2">
                  <FileField label="ID Image (Optional)" value={form.idImageUrl} accept="image/jpeg,image/png,image/webp" onChange={(url) => setForm({ ...form, idImageUrl: url })} />
                </div>
              </div>

              {formError && <p className="text-sm text-red-600">{formError}</p>}

              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-togt-navy">
                  <Link2 className="h-4 w-4 text-togt-orange" /> Change History
                </h3>
                <HistoryList history={editing.history} />
              </div>

              <div className="flex justify-end gap-2">
                {isAdmin && (
                  <Button variant="destructive" onClick={() => { setDeleting(editing); setEditing(null); }} disabled={isSaving}>
                    <Trash2 className="h-4 w-4" /> Delete
                  </Button>
                )}
                <Button variant="outline" onClick={() => setEditing(null)} disabled={isSaving}>Cancel</Button>
                <Button onClick={handleEdit} disabled={isSaving} className="bg-togt-blue text-white hover:bg-togt-blue/90">
                  {isSaving ? "Saving…" : "Save Changes"}
                </Button>
              </div>
            </div>
          </Dialog>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title={`Delete ${deleting?.name ?? "record"}?`}
        description={`This will permanently remove team ${deleting?.teamNumber ?? ""}.`}
        confirmLabel="Delete"
        destructive
        isPending={deleteCallRecord.isPending}
      />

      <Dialog open={teamSettingsOpen} onClose={() => setTeamSettingsOpen(false)} title={`Team Settings${teamFilter ? ` · ${teamFilter}` : ""}`} description="Edit the group name and the verification details shown when a QR code is scanned." size="lg">
        {teamSettingsLoading ? (
          <div className="space-y-2 py-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full rounded-lg" />)}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-800">
              <span className="font-semibold">Team number {teamFilter}</span> is the fixed ID. You can add extra text to the group name for easy recognition (e.g. &quot;{teamFilter} Nov 3 - Nov 13 Umrah&quot;).
            </div>
            <div>
              <Label>Group Name (editable)</Label>
              <Input value={teamName} onChange={(e) => setTeamName(e.target.value)} className="mt-1" placeholder={`${teamFilter} Nov 3 - Nov 13 Umrah`} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>Verification Message</Label>
                <Input value={verificationMessage} onChange={(e) => setVerificationMessage(e.target.value)} className="mt-1" placeholder="Please contact us for any information" />
              </div>
              <div>
                <Label>Contact Phones (comma separated)</Label>
                <Input value={verificationPhones} onChange={(e) => setVerificationPhones(e.target.value)} className="mt-1" placeholder="+251 99 797 9741, +251 99 797 9740" />
              </div>
              <div>
                <Label>Contact Email</Label>
                <Input value={verificationEmail} onChange={(e) => setVerificationEmail(e.target.value)} className="mt-1" placeholder="info@togttrading.com" />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <Label>Emergency Contacts / Hotels (shown on verification screen)</Label>
                <Button type="button" variant="outline" size="sm" onClick={() => setEmergencyContacts((prev) => [...prev, { name: "", city: "", phone: "" }])}>
                  <Plus className="h-3.5 w-3.5" /> Add
                </Button>
              </div>
              <div className="space-y-2">
                {emergencyContacts.map((contact, index) => (
                  <div key={index} className="grid grid-cols-1 gap-2 rounded-lg border border-gray-100 p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
                    <Input value={contact.name} onChange={(e) => setEmergencyContacts((prev) => prev.map((c, i) => i === index ? { ...c, name: e.target.value } : c))} placeholder="Hotel / contact name" />
                    <Input value={contact.city ?? ""} onChange={(e) => setEmergencyContacts((prev) => prev.map((c, i) => i === index ? { ...c, city: e.target.value } : c))} placeholder="City (e.g. Makkah)" />
                    <Input value={contact.phone} onChange={(e) => setEmergencyContacts((prev) => prev.map((c, i) => i === index ? { ...c, phone: e.target.value } : c))} placeholder="Phone number" />
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove contact" onClick={() => setEmergencyContacts((prev) => prev.filter((_, i) => i !== index))}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                ))}
                {emergencyContacts.length === 0 && (
                  <p className="text-xs text-gray-500">No emergency contacts. Default TOGT contacts will be shown on the verification screen.</p>
                )}
              </div>
            </div>

            {teamSettingsError && <p className="text-sm text-red-600">{teamSettingsError}</p>}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setTeamSettingsOpen(false)} disabled={teamSettingsSaving}>Cancel</Button>
              <Button onClick={() => void saveTeamSettings()} disabled={teamSettingsSaving} className="bg-togt-blue text-white hover:bg-togt-blue/90">
                {teamSettingsSaving ? "Saving…" : "Save Team Settings"}
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog open={!!idCardRecord} onClose={() => setIdCardRecord(null)} title="TOGT ID Card" description="Print or download this vertical identification card." size="md">
        {idCardRecord && (
          <div className="space-y-4">
            <div ref={idCardRef} className="mx-auto w-fit"><CallRecordIdCard record={idCardRecord} /></div>
            <div className="flex justify-center gap-2">
              <Button variant="outline" disabled={bulkExporting} onClick={() => void printIdCardBulkSize()}><Printer className="h-4 w-4" /> {bulkExporting ? "Preparing…" : "Print (bulk size)"}</Button>
              <Button variant="outline" onClick={printIdCard}><Printer className="h-4 w-4" /> Print (full size)</Button>
              <Button variant="outline" onClick={() => void downloadPdf()}><Download className="h-4 w-4" /> Download PDF</Button>
              <Button onClick={async () => {
                const canvas = await captureIdCard();
                if (!canvas) return;
                const link = document.createElement("a");
                link.download = `togt-id-${idCardRecord.teamNumber}.png`;
                link.href = canvas.toDataURL("image/png");
                link.click();
              }} className="bg-togt-blue text-white hover:bg-togt-blue/90"><Download className="h-4 w-4" /> Download PNG</Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
