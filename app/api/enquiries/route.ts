import { NextResponse } from "next/server";
import axios from "axios";
import { auth } from "@/auth";
import { serverClient } from "@/lib/axios/clients";
import { enquiryCreateSchema } from "@/validations/enquiry.schema";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ message: "Invalid request origin." }, { status: 403, headers });
  const session = await auth();
  if (!session?.accessToken || session.error) return NextResponse.json({ message: "Sign in again to submit your enquiry." }, { status: 401, headers });
  const input = enquiryCreateSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: "Check the products, quantities and enquiry details." }, { status: 400, headers });
  try {
    const { data, status } = await serverClient.post("/api/v1/enquiries", input.data, { headers: { Authorization: `Bearer ${session.accessToken}` } });
    return NextResponse.json(data, { status, headers });
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status ?? 502 : 502;
    const message = axios.isAxiosError(error) && typeof error.response?.data?.message === "string" ? error.response.data.message : "Unable to submit your enquiry. Please try again.";
    return NextResponse.json({ message }, { status, headers });
  }
}
