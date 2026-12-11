"use client";

import {Avatar, Banner} from "@heroui/react";

const AVATAR_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#a)"/><circle cx="60" cy="46" r="20" fill="#fff" fill-opacity="0.9"/><path d="M26 102c6-18 20-28 34-28s28 10 34 28" fill="#fff" fill-opacity="0.9"/></svg>',
  );

export function DominantGradient() {
  return (
    <div className="w-full max-w-2xl">
      <Banner dominantColorFrom={AVATAR_SVG} gradientSeed="heroui-dominant" radius="lg">
        <Banner.Content className="flex h-full items-end gap-3 p-4">
          <Avatar className="ring-2 ring-white/80" size="lg">
            <Avatar.Image alt="User avatar" src={AVATAR_SVG} />
            <Avatar.Fallback>HU</Avatar.Fallback>
          </Avatar>
          <div className="text-white">
            <p className="text-sm font-semibold">Dominant Gradient</p>
            <p className="text-xs text-white/80">Sampled from the inline SVG avatar</p>
          </div>
        </Banner.Content>
      </Banner>
    </div>
  );
}
