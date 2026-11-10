import { SearchX } from "lucide-react";
import { ButtonLink, Card, Empty } from "@/components/portal/ui";

// Shown inside the portal (sidebar intact) for unknown pages, campaigns the account isn't
// linked to, and pages meant for the other account type.
export default function PortalNotFound() {
  return (
    <div className="mx-auto mt-10 max-w-xl">
      <Card>
        <Empty
          icon={SearchX}
          title="We couldn't find that"
          body="This page doesn't exist, or it isn't linked to your account. If you expected to see a campaign here, ask your VGA lead to link it."
          action={<ButtonLink href="/dashboard">Back to overview</ButtonLink>}
        />
      </Card>
    </div>
  );
}
