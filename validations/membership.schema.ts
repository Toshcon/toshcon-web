import { z } from "zod";

export const inviteMemberSchema = z.strictObject({ email: z.string().trim().email().toLowerCase().max(254) });
export const receivedInvitationsSchema = z.object({ data: z.array(z.object({ id: z.uuid(), organisationName: z.string(), expiresAt: z.iso.datetime({ offset: true }) })) });
export type ReceivedInvitation = z.infer<typeof receivedInvitationsSchema>["data"][number];
export const organisationTeamSchema = z.object({ data: z.object({
  members: z.array(z.object({ id: z.uuid(), name: z.string(), email: z.email(), role: z.enum(["admin", "member", "invited"]).nullable(), isActive: z.boolean() })),
  invitations: z.array(z.object({ id: z.uuid(), email: z.email(), expiresAt: z.iso.datetime({ offset: true }),
    acceptedAt: z.iso.datetime({ offset: true }).nullable(), revokedAt: z.iso.datetime({ offset: true }).nullable(), lastSentAt: z.iso.datetime({ offset: true }).nullable() })),
}) });
export type OrganisationTeamData = z.infer<typeof organisationTeamSchema>["data"];
