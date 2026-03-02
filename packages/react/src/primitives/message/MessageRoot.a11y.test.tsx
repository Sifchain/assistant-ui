// @vitest-environment jsdom

import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MessagePrimitiveRoot } from "./MessageRoot";

let mockIsActive = true;

vi.mock("@assistant-ui/store", () => {
  return {
    useAui: () => ({ message: () => ({ setIsHovering: () => {} }) }),
    useAuiState: (selector: (s: any) => any) =>
      selector({
        message: { id: "m1", role: "assistant", index: 0 },
        thread: { messages: [{ id: "m1", role: "assistant" }] },
      }),
  };
});

vi.mock("../thread/useThreadMessageListNavigation", () => {
  return {
    useThreadMessageListNavigationItem: (_id: string) => ({
      isActive: mockIsActive,
      onFocus: () => {},
      onPointerDown: () => {},
    }),
  };
});

vi.mock("../../context/react/ThreadViewportContext", () => {
  return {
    useThreadViewport: (_selector: any) => "bottom",
  };
});

vi.mock("../thread/ThreadViewportSlack", () => {
  return {
    ThreadPrimitiveViewportSlack: ({ children }: { children: any }) => children,
  };
});

describe("MessagePrimitiveRoot a11y", () => {
  it("sets role=option, aria-selected, stable id, and focus-visible tokens", () => {
    mockIsActive = true;

    const { container } = render(<MessagePrimitiveRoot />);

    const root = container.querySelector<HTMLElement>(
      "[data-aui-message-root]",
    );
    expect(root).toBeTruthy();

    expect(root).toHaveAttribute("role", "option");
    expect(root).toHaveAttribute("aria-selected", "true");
    expect(root).toHaveAttribute("id", "aui-message-m1");
    expect(root).toHaveAttribute("tabIndex", "0");

    const className = root!.getAttribute("class") ?? "";
    expect(className).toContain("focus-visible:ring-ring");
    expect(className).toContain("focus-visible:ring-offset-background");
  });

  it("roves tabIndex to -1 and aria-selected=false when inactive", () => {
    mockIsActive = false;

    const { container } = render(<MessagePrimitiveRoot />);

    const root = container.querySelector<HTMLElement>(
      "[data-aui-message-root]",
    );
    expect(root).toBeTruthy();

    expect(root).toHaveAttribute("tabIndex", "-1");
    expect(root).toHaveAttribute("aria-selected", "false");
  });
});
