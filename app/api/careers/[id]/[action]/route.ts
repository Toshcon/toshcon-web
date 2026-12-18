import { NextResponse } from "next/server";
import axios from "axios";
import { z } from "zod";
import { auth } from "@/auth";
import { APIS } from "@/constants/apis";
import { serverClient } from "@/lib/axios/clients";
import { applicationCreateSchema, resumeUploadSchema } from "@/validations/career.schema";

export async function POST(request: Request, { params }: { params: Promise<{ id: string; action: string }> }) {
  const headers = { "Cache-Control": "no-store" };
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ message: "Invalid request origin." }, { status: 403, headers });
  const session = await auth();
  if (!session?.accessToken || session.error) return NextResponse.json({ message: "Sign in again to submit your application." }, { status: 401, headers });
  const { id, action } = await params;
  if (!z.uuid().safeParse(id).success || (action !== "resume" && action !== "apply")) return NextResponse.json({ message: "Not found." }, { status: 404, headers });
  const schema = action === "resume" ? resumeUploadSchema : applicationCreateSchema;
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: input.error.issues[0]?.message ?? "Check your application details." }, { status: 400, headers });
  try {
    const { data, status } = await serverClient.post(APIS.server.careerAction(id, action), input.data, { headers: { Authorization: `Bearer ${session.accessToken}` } });
    return NextResponse.json(data, { status, headers });
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status ?? 502 : 502;
    const message = axios.isAxiosError(error) && typeof error.response?.data?.message === "string" ? error.response.data.message : "Unable to complete your application. Please try again.";
    return NextResponse.json({ message }, { status, headers });
  }
}
