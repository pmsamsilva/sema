"use client";

import { useRef, useState } from "react";

/**
 * Text input that keeps a local draft and commits (via onCommit) 700ms after
 * the user stops typing, or immediately on blur — so edits autosave without
 * a submit button but don't fire a request on every keystroke.
 */
export function useDraft<T extends string>(
  value: T,
  onCommit: (value: T) => void,
  delay = 700
) {
  const [prevValue, setPrevValue] = useState(value);
  const [draft, setDraft] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Adjust local draft during render when the external value changes
  // (e.g. another user's edit arriving via realtime), per React's guidance
  // for resetting derived state without an effect.
  if (value !== prevValue) {
    setPrevValue(value);
    setDraft(value);
  }

  function commitNow(next: T) {
    if (timer.current) clearTimeout(timer.current);
    if (next !== value) {
      onCommit(next);
    }
  }

  function onChange(next: T) {
    setDraft(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => commitNow(next), delay);
  }

  function onBlur() {
    commitNow(draft);
  }

  return { draft, onChange, onBlur };
}
