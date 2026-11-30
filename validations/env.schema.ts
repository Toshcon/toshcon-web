import { z } from "zod";

export const envSchema = z.object({
  NEXT_PUBLIC_SERVER_BASE_URL: z.url().refine((value) => /^https?:\/\//.test(value)).default("http://localhost:4000"),
});
export const serverEnvSchema = z.object({
  AUTH_SECRET: z.string().min(32),
  AUTH_URL: z.url().default("http://localhost:3001"),
});
