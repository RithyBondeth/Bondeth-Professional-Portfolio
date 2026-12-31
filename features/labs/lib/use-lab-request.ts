import { useSession } from "./session";
import { useRef, useEffect } from "react";

export function useLabRequest() {
  const active = useRef<AbortController | null>(null);
  function cancel() {
    active.current?.abort();
  }
  useEffect(() => () => active.current?.abort(), []);
  function start() {
    cancel();
    active.current = new AbortController();
    return active.current.signal;
  }
  const session = useSession();
  return { start, cancel, postLab: session.post, accept: session.accept };
}
