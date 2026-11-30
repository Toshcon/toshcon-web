import { AuthCard } from "@/components/auth/auth-card";
import { SignupForm } from "@/components/auth/signup-form";

export default function SignupPage() {
  return <AuthCard title="Create an account" description="Enter your name, email, and password. We will email you a verification code."><SignupForm enabled /></AuthCard>;
}
