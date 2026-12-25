import type { Metadata } from "next";
import AuthLayout from "@/components/auth/AuthLayout";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset password | Todos",
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Reset password"
      subtitle="Enter the code from your email and choose a new password."
      footerText="Didn't get a code?"
      footerLinkText="Send again"
      footerHref="/forgot-password"
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
}
