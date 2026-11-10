// Server helpers shared by the workspace tabs (campaign pickers, creators per campaign).
import "server-only";

import * as grade from "./grade/client";
import { clientCampaigns } from "./portal";

// [{ id, name, status }] for every campaign the user may act on.
export async function campaignOptions(user) {
  const rows = await clientCampaigns(user);
  return rows
    .map(({ campaign: c }) => ({ id: c.campaignId, name: c.campaignName, status: c.campaignStatus }))
    .sort((a, b) => (a.status === "COMPLETED") - (b.status === "COMPLETED") || a.name.localeCompare(b.name));
}

// Campaigns with their creators, for pickers (e.g. Quick pay). Skips completed campaigns.
export async function campaignsWithCreators(user) {
  const options = (await campaignOptions(user)).filter((c) => c.status !== "COMPLETED");
  const lists = await Promise.all(options.map((c) => grade.listCampaignCreators(c.id).then((r) => r.creators).catch(() => [])));
  return options.map((c, i) => ({
    ...c,
    creators: lists[i].map((cr) => ({ id: cr.campaignCreatorRecordId, name: cr.creatorName || cr.creatorEmail, email: cr.creatorEmail })),
  }));
}

export const PAYMENT_LABEL = { sending: "Sending", paid: "Paid", pending_approval: "Awaiting approval", failed: "Not paid", unknown: "Checking" };
