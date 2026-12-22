"use client";

import { useState } from "react";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";
import ErrorMessage from "./ErrorMessage";
import { LockIcon, MailIcon, UserIcon } from "@/components/ui/icons";
import axios from "axios";
import { signIn } from "next-auth/react";
import useError from "@/lib/error";

const API = process.env.NEXT_PUBLIC_API_URL;

interface NewUser {
  name: string;
  email: string;
  password: string;
}

export default function SignUpForm() {
  const [newUser, setNewUser] = useState<NewUser>({
    name: "",
    email: "",
    password: "",
  });

  const { error, setError } = useError();
  const [loading, setLoading] = useState<boolean>(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewUser({ ...newUser, [name]: value });
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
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
        label="Name"
        name="name"
        icon={<UserIcon />}
        placeholder="Your name"
        autoComplete="name"
        value={newUser.name}
        onChange={handleChange}
      />
      <FormField
        label="Email"
        name="email"
        icon={<MailIcon />}
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        value={newUser.email}
        onChange={handleChange}
      />
      <FormField
        label="Password"
        name="password"
        icon={<LockIcon />}
        type="password"
        placeholder="At least 6 characters"
        autoComplete="new-password"
        value={newUser.password}
        onChange={handleChange}
      />

      <ErrorMessage message={error} />

      <SubmitButton loading={loading}>Create account</SubmitButton>
    </form>
  );
}
