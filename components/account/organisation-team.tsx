"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { organisationTeamSchema, type OrganisationTeamData } from "@/validations/membership.schema";

const requestMessage = (error: unknown) => axios.isAxiosError(error) && typeof error.response?.data?.message === "string" ? error.response.data.message : "Unable to update the team. Please try again.";

export function OrganisationTeam() {
  const [team, setTeam] = useState<OrganisationTeamData>();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const load = useCallback(async (signal?: AbortSignal) => {
    const { data } = await axios.get("/api/account/team", { signal });
    return organisationTeamSchema.parse(data).data;
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then((data) => { if (!controller.signal.aborted) setTeam(data); }).catch((error) => { if (!controller.signal.aborted) setError(requestMessage(error)); });
    return () => controller.abort();
  }, [load]);

  async function perform(action: "invite" | "resend" | "revoke", id?: string) {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = action === "invite" ? await axios.post("/api/account/invitations", { email })
        : action === "resend" ? await axios.post(`/api/account/invitations/${id}/resend`, {}) : await axios.delete(`/api/account/invitations/${id}`);
      const status = response.data.notification?.status;
      setMessage(action === "revoke" ? "Invitation revoked." : status === "sent" ? "Invitation email sent."
        : status === "not_configured" ? "Invitation saved. Email was not sent because SES keys are not configured. Use Resend after configuration."
          : "Invitation saved, but the email could not be sent. Use Resend to try again.");
      if (action === "invite") setEmail("");
      setTeam(await load());
    } catch (error) { setError(requestMessage(error)); }
    finally { setBusy(false); }
  }

  return <Card><CardHeader><CardTitle>Organisation team</CardTitle></CardHeader><CardContent className="space-y-5">
    <p className="text-sm text-muted-foreground">Invite another person as a member of your organisation. They must sign in with the invited email and accept the invitation within seven days.</p>
    <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); void perform("invite"); }}><label htmlFor="invite-email" className="block text-sm font-medium">Member email</label><Input id="invite-email" type="email" required maxLength={254} value={email} disabled={busy} onChange={(event) => setEmail(event.target.value)} placeholder="member@example.com" /><Button type="submit" disabled={busy}>{busy ? "Saving…" : "Send invitation"}</Button></form>
    {message && <p role="status" className="text-sm">{message}</p>}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {!team && !error && <p role="status" className="text-sm">Loading team…</p>}
    {team && <><section className="space-y-3"><h3 className="font-medium">Members</h3><ul className="space-y-2">{team.members.map((member) => <li key={member.id} className="rounded-lg border p-3"><p className="text-sm font-medium">{member.name}</p><p className="text-sm text-muted-foreground">{member.email} · {member.role === "admin" ? "Organisation admin" : "Member"}{!member.isActive ? " · Inactive" : ""}</p></li>)}</ul></section>
      <section className="space-y-3"><h3 className="font-medium">Invitations</h3>{!team.invitations.length && <p className="text-sm text-muted-foreground">No invitations yet.</p>}<ul className="space-y-3">{team.invitations.map((invitation) => <li key={invitation.id} className="space-y-2 rounded-lg border p-3"><p className="text-sm font-medium">{invitation.email}</p><p className="text-xs text-muted-foreground">{invitation.acceptedAt ? "Accepted" : invitation.revokedAt ? "Revoked" : new Date(invitation.expiresAt) <= new Date() ? "Expired" : "Pending"} · Expires {new Date(invitation.expiresAt).toLocaleDateString("en-IN")}{!invitation.lastSentAt ? " · Email not recorded as sent" : ""}</p>{!invitation.acceptedAt && !invitation.revokedAt && <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={busy} onClick={() => perform("resend", invitation.id)}>Resend invitation</Button><Button type="button" variant="destructive" disabled={busy} onClick={() => perform("revoke", invitation.id)}>Revoke invitation</Button></div>}</li>)}</ul></section>
    </>}
    {error && !team && <Button type="button" variant="outline" disabled={busy} onClick={() => { setError(""); void load().then(setTeam).catch((error) => setError(requestMessage(error))); }}>Retry loading team</Button>}
  </CardContent></Card>;
}
