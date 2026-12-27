import { useState, useEffect } from "react";
import { fetchHealth } from "@/api/health";
export function useHealth() {
  const [status, setStatus] = useState<"checking" | "online" | "unavailable">(
    "checking",
  );
  useEffect(() => {
    const controller = new AbortController();
    fetchHealth(AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]))
      .then(() => {
        if (!controller.signal.aborted) setStatus("online");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("unavailable");
      });
    return () => controller.abort();
  }, []);
  return status;
}
