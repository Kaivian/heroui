"use client";

import {useState} from "react";

import {
  DEFAULT_TUNEPANE_AVATAR,
  DEFAULT_TUNEPANE_BANNER,
  TunePaneProfile,
} from "@/demos/tunepane/TunePaneProfile";
import {useMockData} from "@/hooks/use-mock-data";

const PURPLE_AVATAR = "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg";
const COOL_AVATAR = "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/blue.jpg";
const EMERALD_AVATAR = "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/green.jpg";

export function Preview() {
  const {enabled: mockData} = useMockData();
  const [status, setStatus] = useState("");

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight">Playground</h2>
          <p className="text-sm text-muted">
            Interactive profile header with banner upload/crop, avatar preview modal, and editable
            plan badge.
          </p>
        </div>
        <TunePaneProfile mockData={mockData} onAction={(action) => setStatus(action)} />
        <p className="min-h-5 text-sm text-muted" role="status">
          {status || "\u00a0"}
        </p>
      </section>

      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight">Without Banner</h2>
          <p className="text-sm text-muted">
            Samples a left-dark to right-light dominant gradient from the avatar and shows Set
            Header Image when no cover image is set.
          </p>
        </div>
        <TunePaneProfile
          user={{
            avatarUrl: mockData ? PURPLE_AVATAR : null,
            bannerUrl: null,
            city: mockData ? "Da Nang" : undefined,
            country: mockData ? "Viet Nam" : undefined,
            displayName: mockData ? "Theluc" : "Untitled Artist",
            firstName: mockData ? "Thế Lực" : undefined,
            lastName: mockData ? "Đoàn" : undefined,
            plan: mockData ? "dj-pro" : "free",
          }}
        />
      </section>

      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight">With Banner</h2>
          <p className="text-sm text-muted">
            Displays the cover image with hover Update image dropdown on both banner and avatar,
            plus click-to-preview avatar modal.
          </p>
        </div>
        <TunePaneProfile
          user={{
            avatarUrl: mockData ? DEFAULT_TUNEPANE_AVATAR : null,
            bannerUrl: mockData ? DEFAULT_TUNEPANE_BANNER : null,
            city: mockData ? "Da Nang" : undefined,
            country: mockData ? "Viet Nam" : undefined,
            displayName: mockData ? "PowD" : "Untitled Artist",
            firstName: mockData ? "Thế Lực" : undefined,
            lastName: mockData ? "Đoàn" : undefined,
            plan: mockData ? "pro" : "free",
          }}
        />
      </section>

      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight">Empty State</h2>
          <p className="text-sm text-muted">
            Deterministic fallback gradient and initials avatar when no media or mock data is
            present.
          </p>
        </div>
        <TunePaneProfile mockData={false} />
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight">Badges</h2>
          <p className="text-sm text-muted">
            Compare membership badges and click the Pro badge to customize its label.
          </p>
        </div>
        <div className="grid gap-4">
          <TunePaneProfile
            user={{
              avatarUrl: mockData ? DEFAULT_TUNEPANE_AVATAR : null,
              city: "Tokyo",
              country: "Japan",
              displayName: "Kurogane",
              isVerified: true,
              plan: "pro",
            }}
          />
          <TunePaneProfile
            user={{
              avatarUrl: mockData ? COOL_AVATAR : null,
              city: "Amsterdam",
              country: "Netherlands",
              displayName: "Nocturne FM",
              plan: "dj-pro",
            }}
          />
          <TunePaneProfile
            user={{
              avatarUrl: mockData ? EMERALD_AVATAR : null,
              city: "Toronto",
              country: "Canada",
              displayName: "Modular Nine",
              plan: "producer",
            }}
          />
        </div>
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight">Info Variations</h2>
          <p className="text-sm text-muted">
            Handles minimal display-name-only profiles as well as partial and full metadata.
          </p>
        </div>
        <div className="grid gap-4">
          <TunePaneProfile
            editable={false}
            user={{
              avatarUrl: mockData ? EMERALD_AVATAR : null,
              displayName: "Subtle Wave",
              plan: "free",
            }}
          />
          <TunePaneProfile
            editable={false}
            user={{
              avatarUrl: mockData ? COOL_AVATAR : null,
              displayName: "Elena Vance",
              firstName: "Elena",
              lastName: "Vance",
              plan: "pro",
            }}
          />
        </div>
      </section>
    </div>
  );
}
