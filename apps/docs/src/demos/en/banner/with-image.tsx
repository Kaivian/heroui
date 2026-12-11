"use client";

import {Banner, Button} from "@heroui/react";

const COVER_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="50%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="1200" height="300" fill="url(#g)"/><circle cx="960" cy="80" r="140" fill="#38bdf8" fill-opacity="0.22"/><circle cx="240" cy="240" r="180" fill="#818cf8" fill-opacity="0.2"/></svg>',
  );

export function WithImage() {
  return (
    <div className="w-full max-w-2xl">
      <Banner hasImage radius="lg">
        <Banner.Image showScrim alt="Profile cover" src={COVER_SVG} />
        <Banner.Content className="flex h-full items-end p-4 text-white">
          <div>
            <p className="text-sm font-semibold">HeroUI Design System</p>
            <p className="text-xs text-white/80">Hover the banner to reveal actions</p>
          </div>
        </Banner.Content>
        <Banner.Actions showOnHover>
          <Button size="sm" variant="secondary">
            Change Cover
          </Button>
        </Banner.Actions>
      </Banner>
    </div>
  );
}
