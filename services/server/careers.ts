import "server-only";
import axios from "axios";
import { redirect } from "next/navigation";
import { APIS } from "@/constants/apis";
import { serverClient } from "@/lib/axios/clients";
import { requireIdentity } from "@/lib/current-user";
import { careerSchema } from "@/validations/career.schema";

export async function getCareers() {
  const session = await requireIdentity();
  try {
    const { data } = await serverClient.get(APIS.server.careers, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
    return careerSchema.array().parse(data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) redirect("/auth/signin");
    throw new Error("Unable to load job postings. Please try again.");
  }
}
