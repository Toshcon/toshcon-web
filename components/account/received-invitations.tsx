"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { receivedInvitationsSchema, type ReceivedInvitation } from "@/validations/membership.schema";

export function ReceivedInvitations({ initial }: { initial?: ReceivedInvitation[] }) {
  const router = useRouter();
  const [invitations, setInvitations] = useState(initial);
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState("");
  useEffect(() => {
    if (initial !== undefined) return;
    const controller = new AbortController();
    axios.get("/api/account/invitations", { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) setInvitations(receivedInvitationsSchema.parse(data).data);
    }).catch(() => { if (!controller.signal.aborted) setError("Unable to load invitations. Refresh and try again."); });
    return () => controller.abort();
  }, [initial]);

  async function accept(id: string) {
    setBusy(id); setError("");
    try {
      await axios.post(`/api/account/invitations/${id}/accept`, {});
      router.replace("/"); router.refresh();
    } catch (error) { setError(axios.isAxiosError(error) && error.response?.data?.message || "Unable to accept this invitation."); }
    finally { setBusy(undefined); }
  }

  return <Card><CardHeader><CardTitle>Organisation invitations</CardTitle></CardHeader><CardContent className="space-y-4">
    <p className="text-sm text-muted-foreground">Invitations are available only to the verified email address you signed in with. You can belong to one organisation.</p>
    {invitations === undefined && !error && <p role="status">Loading invitations…</p>}
    {invitations?.length === 0 && <p className="text-sm text-muted-foreground">No pending invitations for this email address.</p>}
    {invitations?.map((invitation) => <div key={invitation.id} className="space-y-3 rounded-lg border p-4"><p className="font-medium">{invitation.organisationName}</p><p className="text-xs text-muted-foreground">Expires {new Date(invitation.expiresAt).toLocaleString("en-IN")}</p><Button type="button" disabled={Boolean(busy)} onClick={() => accept(invitation.id)}>{busy === invitation.id ? "Joining…" : "Accept invitation"}</Button></div>)}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </CardContent></Card>;
}
