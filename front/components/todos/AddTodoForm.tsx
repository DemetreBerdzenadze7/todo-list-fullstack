"use client";

import { PlusIcon } from "@/components/ui/icons";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import Spinner from "@/components/ui/Spinner";
import useError, { getErrorMessage } from "@/lib/error";
import ErrorMessage from "@/components/auth/ErrorMessage";

interface NewTodo {
  task: string;
}

const API = process.env.NEXT_PUBLIC_API_URL;

type AddTodoFormProps = {
  accessToken: string;
};

export default function AddTodoForm({ accessToken }: AddTodoFormProps) {
  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors },
  } = useForm<NewTodo>({
    defaultValues: { task: "" },
  });

  const router = useRouter();
  const { error, setError } = useError();
  // isPending stays true until the POST and router.refresh() are both done
  const [isPending, startTransition] = useTransition();

  // runs only when the task is not empty, so an empty task never sends a request
  const onSubmit = ({ task: sentTask }: NewTodo) => {
    setError("");

    startTransition(async () => {
      try {
        await axios.post(
          `${API}/todos`,
          { task: sentTask },
          { headers: { Authorization: `Bearer ${accessToken}` } },
        );

        // clear the input only if it still holds the sent text:
        // the user may have typed the next task while this one was saving
        if (getValues("task") === sentTask) reset();

        startTransition(() => router.refresh());
      } catch (err) {
        setError(getErrorMessage(err));
      }
    });
  };

  // the validation error first, otherwise the error from the backend
  const message = errors.task?.message || error;

  return (
    <div>
      <form
        className="group flex items-center gap-2 rounded-card border border-border bg-white/4 p-2 transition-all focus-within:border-primary focus-within:shadow-glow"
        onSubmit={handleSubmit(onSubmit)}
      >
        <label htmlFor="task" className="sr-only">
          New task
        </label>
        <input
          id="task"
          type="text"
          placeholder="What do you need to do?"
          autoComplete="off"
          aria-invalid={Boolean(errors.task)}
          {...register("task", {
            validate: (value) => value.trim() !== "" || "Please fill the task field",
          })}
          className="h-11 min-w-0 flex-1 bg-transparent px-3 text-body text-foreground outline-none placeholder:text-muted/60"
        />
        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="flex h-11 shrink-0 items-center gap-2 rounded-field bg-linear-to-r from-primary to-pink px-4 text-label font-semibold text-white shadow-glow transition-all hover:shadow-glow-lg active:scale-[0.97] disabled:cursor-wait disabled:opacity-80 disabled:active:scale-100"
        >
          {isPending ? (
            <Spinner className="size-4" />
          ) : (
            <PlusIcon className="size-4" />
          )}
          <span className="hidden tablet:inline">
            {isPending ? "Adding..." : "Add task"}
          </span>
        </button>
      </form>

      {message && (
        <div className="mt-3">
          <ErrorMessage message={message} />
        </div>
      )}
    </div>
  );
}
