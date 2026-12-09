"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Megaphone } from "lucide-react";
import { useRoleGuard } from "@/hooks/useRoleGuard";
import { LoadingSpinner } from "@/components/dashboard/shared/loading-spinner";
import { NotificationsTab } from "@/components/dashboard/shared/notifications-tab";
import { SettingsTab } from "@/components/dashboard/shared/settings-tab";
import { Button } from "@/components/ui/button";
import { OverviewTab } from "@/components/dashboard/worker/overview-tab";
import { PackagesTab } from "@/components/dashboard/worker/packages-tab";
import { ProgressTab } from "@/components/dashboard/worker/progress-tab";
import { UsersAdminTab } from "@/components/dashboard/admin/users-admin-tab";
import { ReviewsAdminTab } from "@/components/dashboard/admin/reviews-admin-tab";
import { BulkNotificationDialog } from "@/components/dashboard/admin/bulk-notification-dialog";
import { BulkMessagingTab } from "@/components/dashboard/admin/bulk-messaging-tab";
import { AboutControlTab } from "@/components/dashboard/admin/about-control-tab";
import { AdminGroupsTab } from "@/components/dashboard/admin/groups-admin-tab";
import { TicketsTab } from "@/components/dashboard/shared/tickets-tab";
import { AdminTrackingTab } from "@/components/dashboard/admin/tracking-tab";
import { ReportsTab } from "@/components/dashboard/admin/reports-tab";
import { CallTrackerTab } from "@/components/dashboard/shared/call-tracker-tab";
import { GalleryTab } from "@/components/dashboard/shared/gallery-tab";
import { BackupsTab } from "@/components/dashboard/shared/backups-tab";
import { SiteControlTab } from "@/components/dashboard/admin/site-control-tab";
import { GroupSiteTab } from "@/components/dashboard/admin/group-site-tab";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "users", label: "Users" },
  { id: "tickets", label: "Tickets" },
  { id: "calls", label: "Call Tracker" },
  { id: "progress", label: "Progress" },
  { id: "tracking", label: "Tracking" },
  { id: "reports", label: "Reports" },
  { id: "packages", label: "Packages" },
  { id: "groups", label: "Groups" },
  { id: "gallery", label: "Gallery" },
  { id: "reviews", label: "Reviews" },
  { id: "notifications", label: "Notifications" },
  { id: "bulk", label: "Bulk Messaging" },
  { id: "backups", label: "Backups" },
  { id: "site-control", label: "Site Control" },
  { id: "group-site", label: "Group Site" },
  { id: "about", label: "About Section" },
  { id: "settings", label: "Settings" },
];

export default function AdminDashboardPage() {
  const { allowed, isLoading } = useRoleGuard("ADMIN");
  const [tab, setTab] = useState("overview");
  const [bulkOpen, setBulkOpen] = useState(false);
  const searchParams = useSearchParams();
  useEffect(() => { const requested = searchParams.get("tab"); if (requested && TABS.some((item) => item.id === requested)) setTab(requested); }, [searchParams]);

  if (isLoading || !allowed) return <LoadingSpinner label="Loading..." />;

  return (
    <div>
      {tab === "overview" && <OverviewTab />}
      {tab === "users" && <UsersAdminTab />}
      {tab === "tickets" && <TicketsTab staff admin />}
      {tab === "calls" && <CallTrackerTab staff />}
      {tab === "progress" && <ProgressTab admin />}
      {tab === "tracking" && <AdminTrackingTab />}
      {tab === "reports" && <ReportsTab />}
      {tab === "packages" && <PackagesTab />}
      {tab === "groups" && <AdminGroupsTab />}
      {tab === "gallery" && <GalleryTab />}
      {tab === "reviews" && <ReviewsAdminTab />}
      {tab === "notifications" && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button
              onClick={() => setBulkOpen(true)}
              className="bg-togt-orange text-white hover:bg-togt-orange/90"
            >
              <Megaphone className="h-4 w-4" />
              Send bulk notification
            </Button>
          </div>
          <NotificationsTab />
        </div>
      )}
      {tab === "backups" && <BackupsTab />}
      {tab === "site-control" && <SiteControlTab />}
      {tab === "group-site" && <GroupSiteTab />}
      {tab === "bulk" && <BulkMessagingTab />}
      {tab === "about" && <AboutControlTab />}
      {tab === "settings" && <SettingsTab />}
      <BulkNotificationDialog open={bulkOpen} onClose={() => setBulkOpen(false)} />
    </div>
  );
}
