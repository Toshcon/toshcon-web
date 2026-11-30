import { envSchema } from "@/validations/env.schema";

export const env = Object.freeze(envSchema.parse({
  NEXT_PUBLIC_SERVER_BASE_URL: process.env.NEXT_PUBLIC_SERVER_BASE_URL,
}));
