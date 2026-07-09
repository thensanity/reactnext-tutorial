import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import TodoList from "@/components/TodoList";

describe("TodoList", () => {
  it("adds a todo and shows remaining count", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await user.type(
      screen.getByPlaceholderText(/what do you need to do/i),
      "Learn testing",
    );
    await user.click(screen.getByRole("button", { name: /^add$/i }));

    expect(screen.getByText("Learn testing")).toBeInTheDocument();
    expect(screen.getByText(/1 remaining/i)).toBeInTheDocument();
  });

  it("marks a todo as done and updates remaining count", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await user.type(
      screen.getByPlaceholderText(/what do you need to do/i),
      "Ship CI",
    );
    await user.click(screen.getByRole("button", { name: /^add$/i }));
    await user.click(screen.getByRole("button", { name: /^done$/i }));

    expect(screen.getByRole("button", { name: /^undo$/i })).toBeInTheDocument();
    expect(screen.getByText(/0 remaining/i)).toBeInTheDocument();
  });

  it("ignores empty todos", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await user.click(screen.getByRole("button", { name: /^add$/i }));

    expect(screen.getByText(/no todos yet/i)).toBeInTheDocument();
  });
});
