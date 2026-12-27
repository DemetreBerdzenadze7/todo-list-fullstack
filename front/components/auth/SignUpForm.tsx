"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";
import ErrorMessage from "./ErrorMessage";
import { LockIcon, MailIcon, UserIcon } from "@/components/ui/icons";
import axios from "axios";
import { signIn } from "next-auth/react";
import useError, { getErrorMessage } from "@/lib/error";

const API = process.env.NEXT_PUBLIC_API_URL;

interface NewUser {
  name: string;
  email: string;
  password: string;
}

export default function SignUpForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewUser>({
    defaultValues: { name: "", email: "", password: "" },
  });

  const { error, setError } = useError();
  const [loading, setLoading] = useState<boolean>(false);

  // runs only when all fields are valid, so a bad form never sends a request
  const onSubmit = async (newUser: NewUser) => {
    setError("");
    setLoading(true);

    try {
      await axios.post(`${API}/users`, {
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
      });

      await signIn("credentials", {
        email: newUser.email,
        password: newUser.password,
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
        label="Name"
        icon={<UserIcon />}
        placeholder="Your name"
        autoComplete="name"
        error={errors.name?.message}
        {...register("name", {
          required: "Name is required!",
          validate: (value) => value.trim() !== "" || "Name is required!",
        })}
      />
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
        placeholder="At least 6 characters"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register("password", {
          required: "Password is required!",
          minLength: {
            value: 6,
            message: "Password's minimum length must be 6",
          },
          validate: (value) => value.trim() !== "" || "Password is required!",
        })}
      />

      <ErrorMessage message={error} />

      <SubmitButton loading={loading}>Create account</SubmitButton>
    </form>
  );
}
