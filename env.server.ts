import "server-only";
import { serverEnvSchema } from "@/validations/env.schema";

const result = serverEnvSchema.safeParse({
  AUTH_SECRET: process.env.AUTH_SECRET,
  AUTH_URL: process.env.AUTH_URL,
});
if (!result.success) {
  throw new Error(`Invalid client-web environment: ${result.error.issues.map((issue) => issue.path.join(".")).join(", ")}. See .env.example.`);
}
export const serverEnv = Object.freeze(result.data);
