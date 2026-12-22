import type { Todo } from "@/types/todo";
import Background from "@/components/ui/Background";
import Header from "@/components/todos/Header";
import Greeting from "@/components/todos/Greeting";
import StatsPanel from "@/components/todos/StatsPanel";
import TodoList from "@/components/todos/TodoList";
import { getServerSession } from "next-auth";
import { option } from "./api/auth/[...nextauth]/option";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import HomeSkeleton from "@/components/todos/HomeSkeleton";
import axios from "axios";

const API = process.env.API_URL;

async function GetTodos() {
  const session = await getServerSession(option);

  if (!session) redirect("/sign-in");

  const response = await axios.get(`${API}/todos`, {
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
    },
  });

  const todos: Todo[] = response.data;

  const user = session.user;

  const completed = todos.filter((todo) => todo.completed).length;

  return (
    <>
      <Background />
      <Header name={user.name || ""} email={user.email || ""} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 tablet:px-8 tablet:py-12">
        <Greeting name={user.name || ""} />

        <div className="mt-8 flex flex-col gap-6 desktop:grid desktop:grid-cols-[320px_1fr] desktop:items-start">
          <StatsPanel
            total={todos.length}
            active={todos.length - completed}
            completed={completed}
          />
          <TodoList todos={todos} accessToken={session.accessToken} />
        </div>
      </main>
    </>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <GetTodos />
    </Suspense>
  );
}
