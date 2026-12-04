import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/ui";
import GradeTabs from "@/components/admin/GradeTabs";

export const metadata = { title: { default: "Grade", template: "%s · Grade" } };

// VGA's Grade control room: admin-only tools for the Grade account behind the portals.
export default async function GradeLayout({ children }) {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Grade" description="Creator verification, Grade AI, content review and the settings behind the client and creator portals. Only VGA admins can see this." />
      <GradeTabs />
      <div className="mt-6">{children}</div>
    </>
  );
}
