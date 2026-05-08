import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "worker_name";

export function useWorkerName() {
  const [workerName, setWorkerNameState] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setWorkerNameState(localStorage.getItem(STORAGE_KEY));
    setIsReady(true);
  }, []);

  const setWorkerName = useCallback((name: string) => {
    const trimmed = name.trim();
    localStorage.setItem(STORAGE_KEY, trimmed);
    setWorkerNameState(trimmed);
  }, []);

  const clearWorkerName = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setWorkerNameState(null);
  }, []);

  return { workerName, isReady, setWorkerName, clearWorkerName };
}
