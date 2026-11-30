import axios from "axios";
import { env } from "@/env";

export const serverClient = axios.create({
  baseURL: env.NEXT_PUBLIC_SERVER_BASE_URL,
  timeout: 10_000,
  headers: { Accept: "application/json" },
});

export const authClient = axios.create({
  timeout: 10_000,
  headers: { Accept: "application/json" },
});
