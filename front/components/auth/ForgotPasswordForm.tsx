"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";
import ErrorMessage from "./ErrorMessage";
import { MailIcon } from "@/components/ui/icons";
import axios from "axios";
import useError, { getErrorMessage } from "@/lib/error";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL;

interface ForgotPassword {
  email: string;
}

export default function ForgotPasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPassword>({
    defaultValues: { email: "" },
  });

  const { error, setError } = useError();
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  // runs only when the email is valid, so a bad form never sends a request
  const onSubmit = async ({ email }: ForgotPassword) => {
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
    <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormField
        label="Email"
        icon={<MailIcon />}
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email", {
          required: "Email is required!",
          pattern: {
            value: /^\S+@\S+\.\S+$/,
            message: "Please enter a valid email!",
          },
        })}
      />

      <ErrorMessage message={error} />

      <SubmitButton loading={loading}>Send code</SubmitButton>
    </form>
  );
}
