import type { Metadata } from "next";
import AuthLayout from "@/components/auth/AuthLayout";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot password | Todos",
};

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your email and we'll send you a 6-digit code."
      footerText="Remember your password?"
      footerLinkText="Sign in"
      footerHref="/sign-in"
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
