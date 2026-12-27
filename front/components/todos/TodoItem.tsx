"use client";

import { CheckIcon, PencilIcon, TrashIcon } from "@/components/ui/icons";
import TaskTime from "./TaskTime";
import axios from "axios";
import { useRouter } from "next/navigation";
import useError, { getErrorMessage } from "@/lib/error";
import { useState, useTransition } from "react";
import Spinner from "@/components/ui/Spinner";

const API = process.env.NEXT_PUBLIC_API_URL;

type TodoItemProps = {
  task: string;
  completed: boolean;
  createdAt: string;
  id: string;
  accessToken: string;
};

export default function TodoItem({
  task,
  completed,
  createdAt,
  id,
  accessToken,
}: TodoItemProps) {
  const router = useRouter();
  const { error, setError } = useError();

  // one loading flag per button. isPending stays true until the request
  // AND router.refresh() (the new data from the server) are both done
  const [isToggling, startToggle] = useTransition();
  const [isDeleting, startDelete] = useTransition();
  const [isSaving, startSave] = useTransition();
  const isBusy = isToggling || isDeleting || isSaving;

  const handleCompleted = () => {
    setError("");

    startToggle(async () => {
      try {
        await axios.patch(
          `${API}/todos/${id}`,
          { completed: !completed },
          { headers: { Authorization: `Bearer ${accessToken}` } },
        );

        startToggle(() => router.refresh());
      } catch (err) {
        setError(getErrorMessage(err));
      }
    });
  };

  const handleDelete = () => {
    setError("");

    startDelete(async () => {
      try {
        await axios.delete(`${API}/todos/${id}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        startDelete(() => router.refresh());
      } catch (err) {
        setError(getErrorMessage(err));
      }
    });
  };

  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [editTask, setEditTask] = useState<string>(task);

  const handleEdit = () => {
    // an empty task never sends a request
    if (!editTask.trim()) {
      setError("Please fill the task field");
      return;
    }

    setError("");

    startSave(async () => {
      try {
        await axios.patch(
          `${API}/todos/${id}`,
          {
            task: editTask,
          },
          { headers: { Authorization: `Bearer ${accessToken}` } },
        );

        // close the input together with the new text, so the old text doesn't flash
        startSave(() => {
          setIsEdit(false);
          router.refresh();
        });
      } catch (err) {
        setError(getErrorMessage(err));
      }
    });
  };

  return (
    <li
      className={`group flex items-center gap-3 rounded-field border px-4 py-3.5 transition-all ${
        isEdit
          ? "border-primary/40 bg-primary/5 shadow-[0_0_30px_-12px_rgb(124_92_255/0.6)]"
          : "border-border bg-white/3 hover:border-white/15 hover:bg-white/6"
      } ${isDeleting ? "pointer-events-none scale-[0.98] opacity-50" : ""}`}
      aria-busy={isBusy}
    >
      <button
        type="button"
        aria-label={completed ? "Mark as not done" : "Mark as done"}
        onClick={handleCompleted}
        disabled={isBusy}
        className={`grid size-6 shrink-0 place-items-center rounded-full transition-all disabled:cursor-wait ${
          completed
            ? "bg-linear-to-br from-success to-accent text-background shadow-[0_0_16px_-2px_rgb(52_211_153/0.6)]"
            : "border-2 border-white/20 hover:border-primary"
        }`}
      >
        {isToggling ? (
          <Spinner
            className={`size-3.5 ${completed ? "" : "text-primary-hover"}`}
          />
        ) : (
          completed && <CheckIcon className="size-3.5" />
        )}
      </button>

      <div className="min-w-0 flex-1">
        {isEdit ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleEdit();
            }}
          >
            <input
              type="text"
              value={editTask}
              onChange={(e) => setEditTask(e.target.value)}
              autoFocus
              readOnly={isSaving}
              className="mb-1.5 w-full rounded-field border border-white/10 bg-background/70 px-4 py-2.5 text-body text-foreground shadow-[inset_0_1px_2px_rgb(0_0_0/0.4)] caret-accent outline-none transition-all placeholder:text-muted/60 focus:border-primary/70 focus:shadow-[0_0_0_4px_rgb(124_92_255/0.15),0_0_24px_-6px_rgb(124_92_255/0.6)]"
            />
          </form>
        ) : (
          <p
            className={`truncate text-body transition-colors ${
              completed
                ? "text-muted line-through decoration-muted/60"
                : "text-foreground"
            }`}
          >
            {task}
          </p>
        )}
        <TaskTime createdAt={createdAt} />
        {error && <p className="mt-1 text-caption text-error">{error}</p>}
      </div>

      <div
        className={`flex shrink-0 gap-1 transition-opacity ${
          isEdit || isBusy
            ? ""
            : "tablet:opacity-0 tablet:group-hover:opacity-100 tablet:focus-within:opacity-100"
        }`}
      >
        {isEdit ? (
          <button
            type="button"
            aria-label="Save task"
            onClick={handleEdit}
            disabled={isSaving}
            className="grid size-8 place-items-center rounded-lg bg-linear-to-br from-primary to-accent text-background shadow-[0_0_16px_-4px_rgb(124_92_255/0.8)] transition-transform hover:scale-105 disabled:cursor-wait disabled:hover:scale-100"
          >
            {isSaving ? <Spinner /> : <CheckIcon />}
          </button>
        ) : (
          <button
            type="button"
            aria-label="Edit task"
            onClick={() => setIsEdit(true)}
            className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-white/10 hover:text-foreground"
          >
            <PencilIcon />
          </button>
        )}
        <button
          type="button"
          aria-label="Delete task"
          onClick={handleDelete}
          disabled={isBusy}
          className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-error/15 hover:text-error disabled:cursor-wait"
        >
          {isDeleting ? <Spinner className="size-4 text-error" /> : <TrashIcon />}
        </button>
      </div>
    </li>
  );
}
