import { SearchX } from "lucide-react";
import { ButtonLink, Card, EmptyState } from "@/components/admin/ui";

export default function AdminNotFound() {
  return (
    <Card>
      <EmptyState icon={SearchX} title="Not found" action={<ButtonLink href="/admin" variant="primary">Back to dashboard</ButtonLink>}>
        This record may have been deleted, or the link is wrong.
      </EmptyState>
    </Card>
  );
}
