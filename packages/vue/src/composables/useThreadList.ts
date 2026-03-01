import { ref, onMounted, inject } from "vue";
// Placeholder for ThreadList context key (to be implemented)
const ThreadListKey = Symbol("ThreadListContext");

export interface ThreadListState {
  threadIds: string[];
  archivedThreadIds: string[];
}

export function useThreadList() {
  // Inject thread list context (to be provided by a provider in the future)
  const context = inject<any>(ThreadListKey, null);
  // Reactive thread list state (stub)
  const state = ref<ThreadListState>({ threadIds: [], archivedThreadIds: [] });

  // Example: subscribe to thread list updates (stub)
  onMounted(() => {
    // TODO: subscribe to thread list updates and update state
  });

  // Example: select thread (stub)
  function selectThread(threadId: string) {
    // TODO: implement thread selection logic
    if (context && context.selectThread) {
      context.selectThread(threadId);
    }
  }

  return {
    state,
    selectThread,
  };
}
