import axios from "axios";
import { ZodError } from "zod";

export function authError(error: unknown) {
  if (error instanceof ZodError) return error.issues[0]?.message ?? "Check the entered details.";
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (error.response?.status === 401) return "Your session has expired. Sign in again.";
    return error.response?.data?.message ?? "Unable to connect. Please try again.";
  }
  return "Something went wrong. Please try again.";
}
