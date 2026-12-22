import type { Metadata } from "next";
import AuthLayout from "@/components/auth/AuthLayout";
import SignInForm from "@/components/auth/SignInForm";

export const metadata: Metadata = {
  title: "Sign in | Todos",
};

export default function SignInPage() {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to see your todos."
      footerText="Don't have an account?"
      footerLinkText="Sign up"
      footerHref="/sign-up"
    >
      <SignInForm />
    </AuthLayout>
  );
}
