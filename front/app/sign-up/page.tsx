import type { Metadata } from "next";
import AuthLayout from "@/components/auth/AuthLayout";
import SignUpForm from "@/components/auth/SignUpForm";

export const metadata: Metadata = {
  title: "Sign up | Todos",
};

export default function SignUpPage() {
  return (
    <AuthLayout
      title="Create an account"
      subtitle="Start organizing your tasks today."
      footerText="Already have an account?"
      footerLinkText="Sign in"
      footerHref="/sign-in"
    >
      <SignUpForm />
    </AuthLayout>
  );
}
