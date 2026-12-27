"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";
import ErrorMessage from "./ErrorMessage";
import { LockIcon, MailIcon } from "@/components/ui/icons";
import axios from "axios";
import { signIn } from "next-auth/react";
import useError, { getErrorMessage } from "@/lib/error";

const API = process.env.NEXT_PUBLIC_API_URL;

interface User {
  email: string;
  password: string;
}

export default function SignInForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<User>({
    defaultValues: { email: "", password: "" },
  });

  const { error, setError } = useError();
  const [loading, setLoading] = useState<boolean>(false);

  // runs only when all fields are valid, so a bad form never sends a request
  const onSubmit = async (user: User) => {
    setError("");
    setLoading(true);

    try {
      await axios.post(`${API}/users/signIn`, {
        email: user.email,
        password: user.password,
      });

      await signIn("credentials", {
        email: user.email,
        password: user.password,
        callbackUrl: "/",
      });
    } catch (err) {
      setLoading(false);
      setError(getErrorMessage(err));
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
        label="Password"
        icon={<LockIcon />}
        type="password"
        placeholder="••••••"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password", {
          required: "Password is required!",
          validate: (value) => value.trim() !== "" || "Password is required!",
        })}
      />

      <Link
        href="/forgot-password"
        className="self-end text-label font-medium text-muted transition-colors hover:text-primary-hover"
      >
        Forgot password?
      </Link>

      <ErrorMessage message={error} />

      <SubmitButton loading={loading}>Sign in</SubmitButton>
    </form>
  );
}
