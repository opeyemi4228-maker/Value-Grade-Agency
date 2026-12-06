import AdminShell from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { todayKey } from "@/lib/admin/lead";
import { newEnquirySummary } from "@/lib/admin/store";

export default async function PanelLayout({ children }) {
  await requireAdmin();
  const today = todayKey();
  const { counts, latest, due } = await newEnquirySummary(today);
  const pick = ({ id, intent, company, fullName, createdAt, followUpOn, owner }) => ({ id, intent, company, fullName, createdAt, followUpOn, owner });
  return (
    <AdminShell counts={counts} newItems={latest.map(pick)} dueItems={due.map(pick)} today={today}>
      {children}
    </AdminShell>
  );
}
