import PortalShell from "@/components/portal/PortalShell";
import { canSeeData, requireUser } from "@/lib/auth/session";
import * as grade from "@/lib/grade/client";
import { clientApprovals, clientCampaigns, creatorEmail, money } from "@/lib/portal";

export const metadata = {
  title: { default: "Dashboard", template: "%s | VGA Portal" },
  robots: { index: false, follow: false },
};

// Everything the top bar and sidebar need: pending count, campaigns for search, notifications.
// Each lookup fails soft, so a Grade hiccup never blocks the portal from rendering.
async function shellData(user) {
  if (user.type === "client") {
    const [approvals, campaigns] = await Promise.all([
      clientApprovals(user).catch(() => []),
      clientCampaigns(user).catch(() => []),
    ]);
    return {
      pending: approvals.length,
      campaigns: campaigns.map(({ campaign: c }) => ({ id: c.campaignId, name: c.campaignName })),
      notices: approvals.slice(0, 6).map((a) => ({
        id: a.id,
        title: `${a.creatorName} · ${money(a.amount, a.currency)} awaiting approval`,
        body: a.description,
        href: "/dashboard/approvals",
      })),
    };
  }
  const kyc = await grade.kycStatus(creatorEmail(user)).catch(() => null);
  return {
    pending: 0,
    campaigns: [],
    notices: kyc?.kycStatus === "complete" ? [] : [{ id: "kyc", title: "Finish your verification", body: "Needed before your next payout.", href: "/dashboard/verification" }],
  };
}

export default async function DashboardLayout({ children }) {
  const user = await requireUser();
  const linked = canSeeData(user);
  const data = linked ? await shellData(user) : { pending: 0, campaigns: [], notices: [] };
  return (
    <PortalShell
      user={{ name: user.name, email: user.email, company: user.company, type: user.type, canEdit: Boolean(user.can_edit), canPay: Boolean(user.can_pay), isStaff: Boolean(user.is_staff) }}
      linked={linked}
      demo={linked && grade.demoMode()}
      {...data}
    >
      {children}
    </PortalShell>
  );
}
