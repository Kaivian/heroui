"use client";

import {useEffect, useState} from "react";

import {TunePaneNavigationBar} from "@/demos/tunepane/TunePaneNavigationBar";
import {useMockData} from "@/hooks/use-mock-data";

export function Preview() {
  const {enabled: mockData} = useMockData();
  const [status, setStatus] = useState("");
  const [session, setSession] = useState<"guest" | "pending" | "signed-in">("guest");

  useEffect(() => {
    if (session !== "pending") return;
    const timer = window.setTimeout(() => setSession("signed-in"), 750);

    return () => window.clearTimeout(timer);
  }, [session]);

  return (
    <div>
      <TunePaneNavigationBar
        mockData={mockData}
        signedIn={session === "signed-in"}
        signingIn={session === "pending"}
        onSearch={(query) => setStatus(`Search: ${query}`)}
        onSignIn={() => setSession("pending")}
        onAction={(action) => {
          if (action === "Sign out") setSession("guest");
          setStatus(action);
        }}
      />
      <p className="mt-2 min-h-5 text-sm text-muted" role="status">
        {status || "\u00a0"}
      </p>
    </div>
  );
}
