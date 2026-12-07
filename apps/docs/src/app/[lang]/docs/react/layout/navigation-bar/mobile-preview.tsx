"use client";

import type {TunePaneMobileTab} from "@/demos/tunepane/TunePaneMobileNavigation";

import {ChevronRight} from "lucide-react";
import {memo, useCallback, useEffect, useState} from "react";

import {TunePaneMobileNavigation} from "@/demos/tunepane/TunePaneMobileNavigation";
import {useMockData} from "@/hooks/use-mock-data";

import {PhoneFrame} from "./phone-frame";

const POPULAR_TRACKS = [
  {
    artist: "PowD",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/blue.jpg",
    duration: "3:04",
    plays: "300",
    title: "[FREE DL] Trinh x Adamn - Hieu Thu Hai x Binh Gold - PowD Edit (Extended Mix)",
  },
  {
    artist: "PowD",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/green.jpg",
    duration: "5:52",
    plays: "146",
    title: "[FREE DL] Green Light - Quynh Anh Shyn - PowD Remix (Extended Mix)",
  },
  {
    artist: "Neon Echoes",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg",
    duration: "4:18",
    plays: "2.4K",
    title: "Midnight Skyline (Club Edit)",
  },
  {
    artist: "Kaivian",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    duration: "3:42",
    plays: "890",
    title: "Afterglow Sessions Vol. 4",
  },
  {
    artist: "Soraia",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/red.jpg",
    duration: "2:58",
    plays: "1.1K",
    title: "Velvet Bassline (Dub Mix)",
  },
  {
    artist: "Lumen",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/blue.jpg",
    duration: "4:45",
    plays: "640",
    title: "Harbor Lights - Sunset Flip",
  },
  {
    artist: "Miro & Tane",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/green.jpg",
    duration: "3:31",
    plays: "412",
    title: "Cloudburst (Radio Cut)",
  },
  {
    artist: "Kaito",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg",
    duration: "5:10",
    plays: "1.8K",
    title: "Static Dreams (VIP Mix)",
  },
] as const;

const CHART_TRACKS = [
  {artist: "PowD", plays: "18.4K", rank: 1, title: "Hieu Thu Hai x Binh Gold - PowD Edit"},
  {artist: "Soraia", plays: "14.2K", rank: 2, title: "Velvet Bassline (Dub Mix)"},
  {artist: "Neon Echoes", plays: "11.9K", rank: 3, title: "Midnight Skyline (Club Edit)"},
  {artist: "Kaito", plays: "9.6K", rank: 4, title: "Static Dreams (VIP Mix)"},
  {artist: "Kaivian", plays: "7.3K", rank: 5, title: "Afterglow Sessions Vol. 4"},
] as const;

const RECENT_SEARCHES = [
  "PowD Extended Mix",
  "Da Nang Open Format",
  "Deep House 2026",
  "Quynh Anh Shyn Remix",
  "Midnight Skyline",
] as const;

const LIBRARY_ROWS = ["Likes", "Playlists", "Albums", "Following", "History"] as const;

const NOW_PLAYING = {
  artist: "PowD",
  artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/blue.jpg",
  progress: 38,
  title: "Hieu Thu Hai x Binh Gold - PowD Edit",
};

const DemoScreen = memo(function DemoScreen({tab}: {tab: TunePaneMobileTab}) {
  if (tab === "Home") {
    return (
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">Popular tracks</h2>
          <span className="text-xs text-muted">See all</span>
        </div>
        <div className="space-y-3">
          {POPULAR_TRACKS.map((track) => (
            <div key={track.title} className="flex items-center gap-3">
              <img
                alt=""
                className="size-14 shrink-0 rounded-md object-cover"
                decoding="async"
                src={track.artworkUrl}
              />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm leading-snug font-medium text-foreground">
                  {track.title}
                </p>
                <p className="truncate text-xs text-muted">{track.artist}</p>
                <p className="mt-0.5 text-xs text-muted">
                  ▶ {track.plays} · {track.duration}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === "Chart") {
    return (
      <div className="space-y-3 p-4">
        <h2 className="text-base font-semibold text-foreground">Top 50 · Electronic</h2>
        <div className="divide-y divide-separator">
          {CHART_TRACKS.map((item) => (
            <div key={item.rank} className="flex items-center gap-3 py-2.5">
              <span className="w-5 text-center text-sm font-semibold text-muted tabular-nums">
                {item.rank}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
                <p className="truncate text-xs text-muted">
                  {item.artist} · {item.plays} plays
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === "Search") {
    return (
      <div className="space-y-2 p-4">
        <h2 className="text-sm font-semibold text-muted">Recent searches</h2>
        <div className="divide-y divide-separator">
          {RECENT_SEARCHES.map((query) => (
            <div key={query} className="py-2.5 text-sm text-foreground">
              {query}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-4">
      <h2 className="text-base font-semibold text-foreground">Your library</h2>
      <div className="divide-y divide-separator">
        {LIBRARY_ROWS.map((row) => (
          <div key={row} className="flex items-center justify-between py-3">
            <span className="text-sm font-medium text-foreground">{row}</span>
            <ChevronRight aria-hidden="true" className="size-4 text-muted" />
          </div>
        ))}
      </div>
    </div>
  );
});

const renderDemoScreen = (tab: TunePaneMobileTab) => <DemoScreen tab={tab} />;

export function MobilePreview() {
  const {enabled: mockData} = useMockData();
  const [status, setStatus] = useState("");
  const [session, setSession] = useState<"guest" | "pending" | "signed-in">("guest");

  useEffect(() => {
    if (session !== "pending") return;
    const timer = window.setTimeout(() => setSession("signed-in"), 750);

    return () => window.clearTimeout(timer);
  }, [session]);

  const handleSearch = useCallback((query: string) => setStatus(`Search: ${query}`), []);
  const handleSignIn = useCallback(() => setSession("pending"), []);
  const handleAction = useCallback((action: string) => {
    if (action === "Sign out") setSession("guest");
    setStatus(action);
  }, []);

  return (
    <div>
      <PhoneFrame>
        {(portalContainer) => (
          <TunePaneMobileNavigation
            mockData={mockData}
            nowPlaying={mockData ? NOW_PLAYING : undefined}
            portalContainer={portalContainer}
            signedIn={session === "signed-in"}
            signingIn={session === "pending"}
            onAction={handleAction}
            onSearch={handleSearch}
            onSignIn={handleSignIn}
          >
            {mockData ? renderDemoScreen : undefined}
          </TunePaneMobileNavigation>
        )}
      </PhoneFrame>
      <p className="mt-2 min-h-5 text-center text-sm text-muted" role="status">
        {status || "\u00a0"}
      </p>
    </div>
  );
}
