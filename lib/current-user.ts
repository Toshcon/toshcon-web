import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import axios from "axios";
import { auth } from "@/auth";
import { getProfile } from "@/services/server/auth";

export const requireIdentity = cache(async () => {
  const session = await auth();
  if (!session?.accessToken || !session.user?.id || session.error) redirect("/auth/signin");
  return { ...session, accessToken: session.accessToken };
});
export const loadCurrentProfile = cache(async () => {
  const session = await requireIdentity();
  try { return await getProfile(session.accessToken); }
  catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) redirect("/auth/signin");
    throw new Error("Unable to load your account. Please try again or contact support if your account is inactive.");
  }
});
export const requireProfile = cache(async () => {
  const result = await loadCurrentProfile();
  if (!result.data) redirect("/onboarding");
  return result.data;
});
