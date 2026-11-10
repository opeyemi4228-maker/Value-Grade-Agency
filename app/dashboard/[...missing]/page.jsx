import { notFound } from "next/navigation";

// Unknown /dashboard/* URLs get the portal's own 404 (sidebar intact) instead of the public site's.
export default function MissingPortalPage() {
  notFound();
}
