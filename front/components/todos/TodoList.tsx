"use client";

import type { Todo } from "@/types/todo";
import GlassCard from "@/components/ui/GlassCard";
import AddTodoForm from "./AddTodoForm";
import TodoFilters from "./TodoFilters";
import TodoItem from "./TodoItem";
import EmptyState from "./EmptyState";
import useFilter from "@/lib/todoFilter";

type TodoListProps = {
  todos: Todo[];
  accessToken: string;
};

export default function TodoList({ todos, accessToken }: TodoListProps) {
  const { todoFilter, setTodoFilter } = useFilter();

  const filteredTodos = todos.filter(
    (todo) =>
      todoFilter === "All" ||
      (todoFilter === "Active" ? !todo.completed : todo.completed),
  );
  return (
    <GlassCard className="animate-fade-up [animation-delay:160ms]">
      <AddTodoForm accessToken={accessToken} />

      <div className="mt-6 flex flex-col gap-3 tablet:flex-row tablet:items-center tablet:justify-between">
        <h2 className="text-body font-semibold">
          My tasks{" "}
          <span className="ml-1 rounded-full bg-white/10 px-2 py-0.5 text-caption text-muted">
            {todos.length}
          </span>
        </h2>
        <TodoFilters active={todoFilter} onChange={setTodoFilter} />
      </div>

      <div className="mt-4">
        {filteredTodos.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="flex flex-col gap-2">
            {filteredTodos.map((todo) => (
              <TodoItem
                key={todo._id}
                task={todo.task}
                completed={todo.completed}
                createdAt={todo.createdAt}
                id={todo._id}
                accessToken={accessToken}
              />
            ))}
          </ul>
        )}
      </div>
    </GlassCard>
  );
}
