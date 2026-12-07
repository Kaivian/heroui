"use client";

import {useCallback, useEffect, useState} from "react";

export const MOCK_DATA_STORAGE_KEY = "heroui-docs-mock-data";
export const MOCK_DATA_CHANGE_EVENT = "heroui-docs-mock-data-change";

export function getStoredMockData(): boolean {
  if (typeof window === "undefined") {
    return true;
  }

  return window.localStorage.getItem(MOCK_DATA_STORAGE_KEY) !== "false";
}

export function setStoredMockData(enabled: boolean) {
  window.localStorage.setItem(MOCK_DATA_STORAGE_KEY, String(enabled));
  window.dispatchEvent(
    new CustomEvent(MOCK_DATA_CHANGE_EVENT, {
      detail: {enabled},
    }),
  );
}

export function useMockData() {
  const [enabled, setEnabledState] = useState(true);

  useEffect(() => {
    const sync = () => {
      setEnabledState(getStoredMockData());
    };

    sync();
    window.addEventListener(MOCK_DATA_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(MOCK_DATA_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const setEnabled = useCallback((next: boolean) => {
    setStoredMockData(next);
  }, []);

  return {enabled, setEnabled};
}
