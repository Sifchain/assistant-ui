import { inject, ref, onMounted } from "vue";
import { ThreadKey } from "@/context/ThreadContext";

// Thread state type (simplified for now)
export interface ThreadState {
  threadId: string;
  isDisabled: boolean;
  isLoading: boolean;
  isRunning: boolean;
  messages: any[];
}

export function useThread() {
  // Inject thread context (to be provided by ThreadProvider in future)
  const context = inject<any>(ThreadKey, null);
  // Reactive thread state (stub)
  const state = ref<ThreadState | null>(null);

  // Example: subscribe to thread updates (stub)
  onMounted(() => {
    // TODO: subscribe to thread updates and update state
  });

  // Example: send message (stub)
  function send(message: string) {
    // TODO: implement send logic
    if (context && context.append) {
      context.append(message);
    }
  }

  return {
    state,
    send,
  };
}
