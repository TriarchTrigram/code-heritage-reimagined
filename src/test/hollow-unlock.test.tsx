import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DeceitKey } from "@/game/components/deceit-riddles";
import { HOLLOW_SAVE_KEY, LUCKY_SAVE_KEY, DECEIT_SAVE_KEY } from "@/game/lib/aegis-unlock";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
});

describe("Hollow riddle unlock", () => {
  it.each([false, true])("unlocks from the same answer field as Lucky, even when the riddles are completed: %s", (completed) => {
    vi.useFakeTimers();
    if (completed) {
      localStorage.setItem(DECEIT_SAVE_KEY, "1");
      localStorage.setItem(LUCKY_SAVE_KEY, "1");
    }
    const onHollow = vi.fn();
    const onFightHollow = vi.fn();
    render(<DeceitKey onSolved={vi.fn()} onFight={vi.fn()} onLucky={vi.fn()} onFightLucky={vi.fn()} onHollow={onHollow} onFightHollow={onFightHollow} />);
    fireEvent.click(screen.getByRole("button", { name: /key/i }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Hollow" } });
    fireEvent.submit(screen.getByRole("textbox").closest("form") as HTMLFormElement);
    expect(localStorage.getItem(HOLLOW_SAVE_KEY)).toBeNull();
    act(() => vi.advanceTimersByTime(1800));
    expect(localStorage.getItem(HOLLOW_SAVE_KEY)).toBeNull();
    act(() => vi.advanceTimersByTime(2600));
    expect(localStorage.getItem(HOLLOW_SAVE_KEY)).toBe("1");
    expect(onHollow).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: /key/i }));
    fireEvent.click(screen.getByRole("button", { name: "Fight Hollow" }));
    expect(onFightHollow).toHaveBeenCalledTimes(1);
  });
});