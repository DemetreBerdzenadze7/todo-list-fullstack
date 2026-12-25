import FormField from "./FormField";
import SubmitButton from "./SubmitButton";
import { KeyIcon, LockIcon, MailIcon } from "@/components/ui/icons";

export default function ResetPasswordForm() {
  return (
    <form className="flex flex-col gap-5">
      <FormField
        label="Email"
        name="email"
        icon={<MailIcon />}
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
      />
      <FormField
        label="Code"
        name="otpCode"
        icon={<KeyIcon />}
        placeholder="6-digit code"
        autoComplete="one-time-code"
      />
      <FormField
        label="New password"
        name="newPassword"
        icon={<LockIcon />}
        type="password"
        placeholder="At least 6 characters"
        autoComplete="new-password"
      />

      <SubmitButton>Reset password</SubmitButton>
    </form>
  );
}
