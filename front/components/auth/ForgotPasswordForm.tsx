"use client";

import { useState } from "react";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";
import ErrorMessage from "./ErrorMessage";
import { MailIcon } from "@/components/ui/icons";
import axios from "axios";
import useError, { getErrorMessage } from "@/lib/error";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState<string>("");
  const { error, setError } = useError();
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await axios.post(`${API}/users/forgot-password`, { email });
      router.push("/reset-password");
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
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        autoComplete="email"
      />

      <ErrorMessage message={error} />

      <SubmitButton loading={loading}>Send code</SubmitButton>
    </form>
  );
}
