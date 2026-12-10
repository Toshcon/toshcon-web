import axios from "axios";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { serverClient } from "@/lib/axios/clients";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const headers = { "Cache-Control": "no-store" };
  if (!session?.accessToken || session.error) return NextResponse.json({ message: "Sign in to open this file." }, { status: 401, headers });
  const id = z.uuid().safeParse((await params).id);
  const key = new URL(request.url).searchParams.get("key");
  if (!id.success || !key || key.length > 500) return NextResponse.json({ message: "Invalid product file." }, { status: 400, headers });
  try {
    const { data } = await serverClient.get(`/api/v1/catalog/products/${id.data}/file`, {
      params: { key }, headers: { Authorization: `Bearer ${session.accessToken}` },
    });
    const url = z.url().parse(data.url);
    if (new URL(url).protocol !== "https:") throw new Error("Invalid file URL");
    const response = NextResponse.redirect(url);
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status ?? 502 : 502;
    return NextResponse.json({ message: "Unable to open this product file. Please try again." }, { status, headers });
  }
}
