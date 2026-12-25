"use client";

import { useState } from "react";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";
import ErrorMessage from "./ErrorMessage";
import { KeyIcon, LockIcon, MailIcon } from "@/components/ui/icons";
import useError, { getErrorMessage } from "@/lib/error";
import axios from "axios";
import { useRouter } from "next/navigation";

interface NewPassword {
  email: string;
  otpCode: string;
  newPassword: string;
}

const API = process.env.NEXT_PUBLIC_API_URL;

export default function ResetPasswordForm() {
  const [newPassowordForm, setNewPassowordForm] = useState<NewPassword>({
    email: "",
    otpCode: "",
    newPassword: "",
  });

  const router = useRouter();

  const { error, setError } = useError();
  const [loading, setLoading] = useState<boolean>(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewPassowordForm({ ...newPassowordForm, [name]: value });
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await axios.post(`${API}/users/reset-password`, {
        email: newPassowordForm.email,
        otpCode: newPassowordForm.otpCode,
        newPassword: newPassowordForm.newPassword,
      });

      setNewPassowordForm({
        email: "",
        otpCode: "",
        newPassword: "",
      });

      router.push("/sign-in");
    } catch (error) {
      console.error(error);
      setLoading(false);
      setError(getErrorMessage(error));
    }
  };
  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
      <FormField
        label="Email"
        name="email"
        icon={<MailIcon />}
        type="email"
        value={newPassowordForm.email}
        onChange={handleChange}
        placeholder="you@example.com"
        autoComplete="email"
      />
      <FormField
        label="Code"
        name="otpCode"
        icon={<KeyIcon />}
        placeholder="6-digit code"
        value={newPassowordForm.otpCode}
        onChange={handleChange}
        autoComplete="one-time-code"
      />
      <FormField
        label="New password"
        name="newPassword"
        icon={<LockIcon />}
        type="password"
        value={newPassowordForm.newPassword}
        onChange={handleChange}
        placeholder="At least 6 characters"
        autoComplete="new-password"
      />

      <ErrorMessage message={error} />

      <SubmitButton loading={loading}>Reset password</SubmitButton>
    </form>
  );
}
