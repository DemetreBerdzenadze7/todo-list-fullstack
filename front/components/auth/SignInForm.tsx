"use client";

import { useState } from "react";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";
import ErrorMessage from "./ErrorMessage";
import { LockIcon, MailIcon } from "@/components/ui/icons";
import axios from "axios";
import { signIn } from "next-auth/react";
import useError from "@/lib/error";

const API = process.env.NEXT_PUBLIC_API_URL;

interface User {
  email: string;
  password: string;
}

export default function SignInForm() {
  const [user, setUser] = useState<User>({
    email: "",
    password: "",
  });

  const { error, setError } = useError();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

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
      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data.message);
      } else {
        setError("Something went wrong, please try again!");
      }
    }
  };
  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
      <FormField
        label="Email"
        name="email"
        icon={<MailIcon />}
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        value={user.email}
        onChange={handleChange}
      />
      <FormField
        label="Password"
        name="password"
        icon={<LockIcon />}
        type="password"
        placeholder="••••••"
        autoComplete="current-password"
        value={user.password}
        onChange={handleChange}
      />

      <ErrorMessage message={error} />

      <SubmitButton>Sign in</SubmitButton>
    </form>
  );
}
