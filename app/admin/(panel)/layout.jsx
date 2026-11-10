import AdminShell from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { newEnquirySummary } from "@/lib/admin/store";

export default async function PanelLayout({ children }) {
  await requireAdmin();
  const { counts, latest } = await newEnquirySummary();
  const newItems = latest.map(({ id, intent, company, fullName, createdAt }) => ({ id, intent, company, fullName, createdAt }));
  return (
    <AdminShell counts={counts} newItems={newItems}>
      {children}
    </AdminShell>
  );
}
