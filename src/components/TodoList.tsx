"use client";

import { FormEvent, useState } from "react";

type Todo = {
  id: number;
  text: string;
  completed: boolean;
};

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");

  const remaining = todos.filter((todo) => !todo.completed).length;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = input.trim();
    if (!text) return;

    setTodos((prev) => [...prev, { id: Date.now(), text, completed: false }]);
    setInput("");
  }

  function removeTodo(id: number) {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  function toggleTodo(id: number) {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <p className="mb-6 text-sm font-medium uppercase tracking-wide text-zinc-500">
        Exercise 2: Todo List
      </p>

      <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="What do you need to do?"
          className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
        />
        <button
          type="submit"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Add
        </button>
      </form>

      {todos.length === 0 ? (
        <p className="text-center text-sm text-zinc-500">No todos yet. Add one above.</p>
      ) : (
        <ul className="space-y-2">
          {todos.map((todo) => (
            <li
              key={todo.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 px-4 py-3 dark:border-zinc-700"
            >
              <span
                className={`flex-1 text-zinc-900 dark:text-zinc-50 ${
                  todo.completed ? "text-zinc-400 line-through dark:text-zinc-500" : ""
                }`}
              >
                {todo.text}
              </span>

              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => toggleTodo(todo.id)}
                  className="text-sm font-medium text-green-600 transition hover:text-green-500"
                >
                  {todo.completed ? "Undo" : "Done"}
                </button>
                <button
                  type="button"
                  onClick={() => removeTodo(todo.id)}
                  className="text-sm font-medium text-red-600 transition hover:text-red-500"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {todos.length > 0 && (
        <div className="mt-6 flex items-center justify-between border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <p className="text-sm text-zinc-500">
            {remaining} remaining · {todos.length} total
          </p>
          <button
            type="button"
            onClick={() => setTodos([])}
            className="text-sm font-medium text-red-600 transition hover:text-red-500"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
