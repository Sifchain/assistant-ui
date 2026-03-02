// @vitest-environment jsdom

import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ThreadPrimitiveViewport } from "./ThreadViewport";

const keys = {
  arrowUp: "ArrowUp",
  arrowDown: "ArrowDown",
  home: "Home",
  end: "End",
  pageUp: "PageUp",
  pageDown: "PageDown",
} as const;

type Key = (typeof keys)[keyof typeof keys];

const dispatchKey = (el: HTMLElement, key: Key) => {
  el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
};

const MessageRoot = ({ id }: { id: string }) => {
  return (
    <div
      id={`aui-message-${id}`}
      data-message-id={id}
      data-aui-message-root=""
      tabIndex={-1}
    />
  );
};

describe("ThreadViewport keyboard navigation", () => {
  it("focuses the last message and updates aria-activedescendant when focusing the container", () => {
    const { container } = render(
      <ThreadPrimitiveViewport>
        <MessageRoot id="m1" />
        <MessageRoot id="m2" />
        <MessageRoot id="m3" />
      </ThreadPrimitiveViewport>,
    );

    const viewport =
      container.querySelector<HTMLDivElement>('[role="listbox"]');
    expect(viewport).toBeTruthy();

    viewport!.focus();

    expect(document.activeElement).toBe(
      container.querySelector('[data-message-id="m3"]'),
    );
    expect(viewport).toHaveAttribute("aria-activedescendant", "aui-message-m3");
  });

  it("ArrowUp/ArrowDown/Home/End/PageUp/PageDown move focus and keep aria-activedescendant in sync", () => {
    const { container } = render(
      <ThreadPrimitiveViewport>
        <MessageRoot id="m1" />
        <MessageRoot id="m2" />
        <MessageRoot id="m3" />
        <MessageRoot id="m4" />
        <MessageRoot id="m5" />
        <MessageRoot id="m6" />
        <MessageRoot id="m7" />
      </ThreadPrimitiveViewport>,
    );

    const viewport =
      container.querySelector<HTMLDivElement>('[role="listbox"]')!;
    viewport.focus();

    dispatchKey(viewport, keys.arrowUp);
    expect(document.activeElement).toBe(
      container.querySelector('[data-message-id="m6"]'),
    );
    expect(viewport).toHaveAttribute("aria-activedescendant", "aui-message-m6");

    dispatchKey(viewport, keys.home);
    expect(document.activeElement).toBe(
      container.querySelector('[data-message-id="m1"]'),
    );
    expect(viewport).toHaveAttribute("aria-activedescendant", "aui-message-m1");

    dispatchKey(viewport, keys.end);
    expect(document.activeElement).toBe(
      container.querySelector('[data-message-id="m7"]'),
    );
    expect(viewport).toHaveAttribute("aria-activedescendant", "aui-message-m7");

    dispatchKey(viewport, keys.pageUp);
    expect(document.activeElement).toBe(
      container.querySelector('[data-message-id="m2"]'),
    );
    expect(viewport).toHaveAttribute("aria-activedescendant", "aui-message-m2");

    dispatchKey(viewport, keys.pageDown);
    expect(document.activeElement).toBe(
      container.querySelector('[data-message-id="m7"]'),
    );
    expect(viewport).toHaveAttribute("aria-activedescendant", "aui-message-m7");

    dispatchKey(viewport, keys.arrowDown);
    expect(document.activeElement).toBe(
      container.querySelector('[data-message-id="m7"]'),
    );
    expect(viewport).toHaveAttribute("aria-activedescendant", "aui-message-m7");
  });

  it("calls scrollIntoView on the newly-focused message (stubbed)", () => {
    const scrollIntoView = vi.fn();
    const spy = vi
      .spyOn(HTMLElement.prototype, "scrollIntoView")
      .mockImplementation(scrollIntoView);

    const { container } = render(
      <ThreadPrimitiveViewport>
        <MessageRoot id="m1" />
        <MessageRoot id="m2" />
        <MessageRoot id="m3" />
      </ThreadPrimitiveViewport>,
    );

    const viewport =
      container.querySelector<HTMLDivElement>('[role="listbox"]')!;
    viewport.focus();

    scrollIntoView.mockClear();
    dispatchKey(viewport, keys.arrowUp);

    expect(container.querySelector('[data-message-id="m2"]')).toBe(
      document.activeElement,
    );
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    spy.mockRestore();
  });
});
