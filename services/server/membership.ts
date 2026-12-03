import "server-only";
import { serverClient } from "@/lib/axios/clients";
import { receivedInvitationsSchema } from "@/validations/membership.schema";

export async function getReceivedInvitations(token: string) {
  const { data } = await serverClient.get("/api/v1/membership/invitations", { headers: { Authorization: `Bearer ${token}` } });
  return receivedInvitationsSchema.parse(data).data;
}
