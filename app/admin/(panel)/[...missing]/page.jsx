import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";

// Unknown /admin/* URLs get the admin's own 404 inside the panel instead of the public site's.
export default async function MissingAdminPage() {
  await requireAdmin();
  notFound();
}
