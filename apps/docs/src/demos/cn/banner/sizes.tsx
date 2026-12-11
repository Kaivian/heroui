"use client";

import {Banner} from "@heroui/react";

export function Sizes() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <Banner gradientSeed="banner-sm" radius="lg" size="sm">
        <Banner.Content className="flex h-full items-center px-4 text-sm font-medium text-white">
          小尺寸 (sm)
        </Banner.Content>
      </Banner>
      <Banner gradientSeed="banner-md" radius="lg" size="md">
        <Banner.Content className="flex h-full items-center px-4 text-sm font-medium text-white">
          中尺寸 (md)
        </Banner.Content>
      </Banner>
      <Banner gradientSeed="banner-lg" radius="lg" size="lg">
        <Banner.Content className="flex h-full items-center px-4 text-sm font-medium text-white">
          大尺寸 (lg)
        </Banner.Content>
      </Banner>
    </div>
  );
}
