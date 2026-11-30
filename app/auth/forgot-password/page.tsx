import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default function ForgotPasswordPage() {
  return <AuthCard title="Reset your password" description="Enter your email to receive a reset code."><ResetPasswordForm /></AuthCard>;
}
