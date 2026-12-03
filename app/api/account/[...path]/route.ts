import { NextResponse } from "next/server";
import axios from "axios";
import { auth } from "@/auth";
import { serverClient } from "@/lib/axios/clients";
import { gstAttachmentSchema, gstUploadSchema } from "@/validations/gst.schema";
import { inviteMemberSchema } from "@/validations/membership.schema";

async function account(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (request.method !== "GET" && request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  const session = await auth();
  if (!session?.accessToken || session.error) return NextResponse.json({ message: "Sign in again to continue." }, { status: 401 });
  const path = (await params).path.join("/");
  const fileRequest = /^gst-certificates\/[0-9a-f-]{36}\/file$/.test(path);
  const invitationAction = /^invitations\/[0-9a-f-]{36}\/(accept|resend)$/.test(path);
  const invitationDelete = /^invitations\/[0-9a-f-]{36}$/.test(path);
  const membership = path === "team" || path === "invitations" || invitationAction || invitationDelete;
  const allowed = request.method === "GET" ? ["gst-certificates", "team", "invitations"].includes(path) || fileRequest
    : request.method === "DELETE" ? invitationDelete : ["gst-certificates", "gst-upload-url", "invitations"].includes(path) || invitationAction;
  if (!allowed) return NextResponse.json({ message: "Not found." }, { status: 404 });
  let input;
  if (request.method === "POST") {
    if (invitationAction) input = {};
    else {
      const schema = path === "invitations" ? inviteMemberSchema : path === "gst-upload-url" ? gstUploadSchema : gstAttachmentSchema;
      const parsed = schema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return NextResponse.json({ message: "Check the submitted details." }, { status: 400 });
      input = parsed.data;
    }
  }
  try {
    const { data, status } = await serverClient.request({
      url: membership ? `/api/v1/membership/${path}` : path === "gst-upload-url" ? "/api/v1/uploads" : `/api/v1/users/me/${path}`,
      method: request.method, headers: { Authorization: `Bearer ${session.accessToken}` },
      ...(input ? { data: path === "gst-upload-url" ? { ...input, kind: "gst" } : input } : {}),
    });
    if (fileRequest) {
      const response = NextResponse.redirect(data.url);
      response.headers.set("Cache-Control", "no-store");
      return response;
    }
    return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status ?? 502 : 502;
    const message = axios.isAxiosError(error) && typeof error.response?.data?.message === "string" ? error.response.data.message : "Unable to process the certificate. Please try again.";
    return NextResponse.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
  }
}
export { account as GET, account as POST, account as DELETE };
