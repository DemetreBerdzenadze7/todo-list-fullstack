"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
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
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewPassword>({
    defaultValues: { email: "", otpCode: "", newPassword: "" },
  });

  const router = useRouter();

  const { error, setError } = useError();
  const [loading, setLoading] = useState<boolean>(false);

  // runs only when all fields are valid, so a bad form never sends a request
  const onSubmit = async (data: NewPassword) => {
    setError("");
    setLoading(true);

    try {
      await axios.post(`${API}/users/reset-password`, {
        email: data.email,
        otpCode: data.otpCode,
        newPassword: data.newPassword,
      });

      reset();
      router.push("/sign-in");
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
      <FormField
        label="Code"
        icon={<KeyIcon />}
        placeholder="6-digit code"
        autoComplete="one-time-code"
        error={errors.otpCode?.message}
        {...register("otpCode", {
          required: "Code is required!",
          pattern: {
            value: /^\d{6}$/,
            message: "Code must be 6 digits!",
          },
        })}
      />
      <FormField
        label="New password"
        icon={<LockIcon />}
        type="password"
        placeholder="At least 6 characters"
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...register("newPassword", {
          required: "Password is required!",
          minLength: {
            value: 6,
            message: "Password's minimum length must be 6",
          },
          validate: (value) => value.trim() !== "" || "Password is required!",
        })}
      />

      <ErrorMessage message={error} />

      <SubmitButton loading={loading}>Reset password</SubmitButton>
    </form>
  );
}
