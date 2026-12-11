"use client";

import {TunepaneNavigationBar} from "@heroui/react";
import {useEffect, useState} from "react";

import {MOCK_MESSAGES, MOCK_NOTIFICATIONS} from "@/demos/tunepane/shared/inbox-data";
import {DEFAULT_TUNEPANE_USER} from "@/demos/tunepane/shared/navigation-data";
import {useMockData} from "@/hooks/use-mock-data";

import {DemoScreen, NOW_PLAYING} from "./demo-screen";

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
      <TunepaneNavigationBar
        className="max-md:h-[min(40rem,75dvh)]"
        nowPlaying={mockData ? NOW_PLAYING : undefined}
        signedIn={session === "signed-in"}
        signingIn={session === "pending"}
        unreadMessages={mockData ? 2 : 0}
        unreadNotifications={mockData ? 6 : 0}
        user={session === "signed-in" ? DEFAULT_TUNEPANE_USER : undefined}
        messages={{
          items: mockData ? MOCK_MESSAGES : [],
          onSelect: (item) => setStatus(item.sender),
        }}
        notifications={{
          items: mockData ? MOCK_NOTIFICATIONS : [],
          onSelect: (item) => setStatus(item.actor),
        }}
        onSearch={(query) => setStatus(`Search: ${query}`)}
        onSignIn={() => setSession("pending")}
        onAction={(action) => {
          if (action === "Sign out") setSession("guest");
          setStatus(action);
        }}
      >
        {(tab) =>
          mockData && (
            <div className="md:hidden">
              <DemoScreen tab={tab} />
            </div>
          )
        }
      </TunepaneNavigationBar>
      <p className="mt-2 min-h-5 text-sm text-muted" role="status">
        {status || "\u00a0"}
      </p>
    </div>
  );
}
