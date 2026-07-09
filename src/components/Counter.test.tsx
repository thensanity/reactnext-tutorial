import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Counter from "@/components/Counter";

describe("Counter", () => {
  it("starts at 0 and increases when Increase is clicked", async () => {
    const user = userEvent.setup();
    render(<Counter />);

    expect(screen.getByText("0")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /increase/i }));

    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("resets to 0 when Reset is clicked", async () => {
    const user = userEvent.setup();
    render(<Counter />);

    await user.click(screen.getByRole("button", { name: /increase/i }));
    await user.click(screen.getByRole("button", { name: /increase/i }));
    await user.click(screen.getByRole("button", { name: /reset/i }));

    expect(screen.getByText("0")).toBeInTheDocument();
  });
});
