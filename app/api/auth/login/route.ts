import { NextResponse } from "next/server";
import { serverEnv } from "@/env.server";
import { loginCredentials } from "@/lib/auth/login";
import { isSameOriginLogin } from "@/lib/auth/request-origin";
import { loginSchema } from "@/validations";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (!isSameOriginLogin(request.headers.get("origin"), request.headers.get("content-type"), serverEnv.AUTH_URL)) {
    return NextResponse.json({ message: "Invalid sign-in request." }, { status: 403, headers });
  }
  if (Number(request.headers.get("content-length")) > 16_384) {
    return NextResponse.json({ message: "Sign-in request is too large." }, { status: 413, headers });
  }
  let input;
  try {
    const text = await request.text();
    if (text.length > 16_384) return NextResponse.json({ message: "Sign-in request is too large." }, { status: 413, headers });
    input = loginSchema.safeParse(JSON.parse(text));
  } catch {
    return NextResponse.json({ message: "Invalid sign-in request." }, { status: 400, headers });
  }
  if (!input.success) return NextResponse.json({ ok: false, message: input.error.issues[0]?.message ?? "Check your details." }, { headers });
  return NextResponse.json(await loginCredentials(input.data), { headers });
}
