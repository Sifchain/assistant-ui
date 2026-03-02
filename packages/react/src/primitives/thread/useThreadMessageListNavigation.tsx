"use client";

import { useThread } from "../../context/react/ThreadContext";
import { useThreadViewportStore } from "../../context/react/ThreadViewportContext";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuiState } from "@assistant-ui/store";

type NavigationKey =
  | "ArrowDown"
  | "ArrowUp"
  | "Home"
  | "End"
  | "PageDown"
  | "PageUp";

const isNavigationKey = (key: string): key is NavigationKey => {
  return (
    key === "ArrowDown" ||
    key === "ArrowUp" ||
    key === "Home" ||
    key === "End" ||
    key === "PageDown" ||
    key === "PageUp"
  );
};

const clamp = (value: number, min: number, max: number) => {
  return Math.max(min, Math.min(max, value));
};

const DEFAULT_PAGE_JUMP = 5;

const getMessageRoots = (container: HTMLElement) => {
  return Array.from(
    container.querySelectorAll<HTMLElement>("[data-aui-message-root]"),
  );
};

const getMessageIdFromEl = (el: HTMLElement) => {
  return el.getAttribute("data-message-id");
};

const focusMessageEl = (el: HTMLElement) => {
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: "nearest", inline: "nearest" });
};

export type ThreadMessageListNavigation = ReturnType<
  typeof useThreadMessageListNavigationInternal
>;

export const ThreadMessageListNavigationProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const value = useThreadMessageListNavigationInternal();

  return (
    <ThreadMessageListNavigationContext.Provider value={value}>
      {children}
    </ThreadMessageListNavigationContext.Provider>
  );
};

const useThreadMessageListNavigationInternal = () => {
  const containerRef = useRef<HTMLElement | null>(null);

  const [activeId, setActiveId] = useState<string | null>(null);
  const activeIdRef = useRef<string | null>(null);
  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  const thread = useThread();
  const messages = useAuiState((s) => s.thread.messages);

  const threadViewportStore = useThreadViewportStore({ optional: true });

  const messageIds = useMemo(() => messages.map((m) => m.id), [messages]);

  useEffect(() => {
    if (activeId && messageIds.includes(activeId)) return;
    if (messageIds.length === 0) {
      setActiveId(null);
    } else {
      setActiveId(messageIds.at(-1) ?? null);
    }
  }, [activeId, messageIds]);

  const focusById = useCallback((id: string | null) => {
    if (!id) return;
    const container = containerRef.current;
    if (!container) return;

    const el = container.querySelector<HTMLElement>(
      `[data-message-id="${CSS.escape(id)}"]`,
    );
    if (!el) return;

    setActiveId(id);
    focusMessageEl(el);
  }, []);

  const moveActiveBy = useCallback(
    (delta: number) => {
      const ids = messageIds;
      if (ids.length === 0) return;

      const currentId = activeIdRef.current;
      const currentIndex = currentId ? ids.indexOf(currentId) : -1;
      const from = currentIndex >= 0 ? currentIndex : ids.length - 1;
      const next = clamp(from + delta, 0, ids.length - 1);
      focusById(ids[next] ?? null);
    },
    [focusById, messageIds],
  );

  const setActiveToBoundary = useCallback(
    (boundary: "first" | "last") => {
      if (messageIds.length === 0) return;
      focusById(boundary === "first" ? messageIds[0]! : messageIds.at(-1)!);
    },
    [focusById, messageIds],
  );

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.defaultPrevented) return;
      if (!isNavigationKey(event.key)) return;

      if (thread?.composer.getState().isEditing) return;

      event.preventDefault();

      switch (event.key) {
        case "ArrowDown":
          moveActiveBy(1);
          return;
        case "ArrowUp":
          moveActiveBy(-1);
          return;
        case "Home":
          setActiveToBoundary("first");
          return;
        case "End":
          setActiveToBoundary("last");
          return;
        case "PageDown":
          moveActiveBy(DEFAULT_PAGE_JUMP);
          return;
        case "PageUp":
          moveActiveBy(-DEFAULT_PAGE_JUMP);
          return;
      }
    },
    [moveActiveBy, setActiveToBoundary, thread],
  );

  const onContainerFocus = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const roots = getMessageRoots(container);
    if (roots.length === 0) return;

    const id = activeIdRef.current ?? messageIds.at(-1) ?? null;
    if (!id) return;

    const el = container.querySelector<HTMLElement>(
      `[data-message-id="${CSS.escape(id)}"]`,
    );

    if (el) {
      focusMessageEl(el);
      setActiveId(id);
      return;
    }

    const last = roots.at(-1);
    if (last) {
      const lastId = getMessageIdFromEl(last);
      setActiveId(lastId);
      focusMessageEl(last);
    }
  }, [messageIds]);

  const getItemProps = useCallback(
    (id: string) => {
      const isActive = activeId === id;
      return {
        isActive,
        onFocus: () => setActiveId(id),
        onPointerDown: () => setActiveId(id),
      };
    },
    [activeId],
  );

  useEffect(() => {
    if (!threadViewportStore) return;
    return threadViewportStore.subscribe((state, prev) => {
      if (state.turnAnchor !== prev.turnAnchor) {
        setActiveId((id) => id ?? messageIds.at(-1) ?? null);
      }
    });
  }, [messageIds, threadViewportStore]);

  return {
    activeId,
    setContainerRef: (el: HTMLElement | null) => {
      containerRef.current = el;
    },
    onKeyDown,
    onContainerFocus,
    getItemProps,
  };
};

const ThreadMessageListNavigationContext =
  createContext<ThreadMessageListNavigation | null>(null);

const useThreadMessageListNavigationContext = () => {
  const value = useContext(ThreadMessageListNavigationContext);
  if (!value) {
    throw new Error(
      "useThreadMessageListNavigationItem must be used within ThreadPrimitive.Viewport",
    );
  }
  return value;
};

export const useThreadMessageListNavigation = () => {
  return useThreadMessageListNavigationContext();
};

export const useThreadMessageListNavigationItem = (id: string) => {
  const nav = useThreadMessageListNavigationContext();
  return nav.getItemProps(id);
};
