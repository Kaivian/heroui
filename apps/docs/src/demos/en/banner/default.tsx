"use client";

import {Banner, Button} from "@heroui/react";

export function Default() {
  return (
    <div className="w-full max-w-2xl">
      <Banner gradientSeed="heroui-banner-default" radius="lg">
        <Banner.Actions>
          <Button size="sm" variant="secondary">
            Set Header Image
          </Button>
        </Banner.Actions>
      </Banner>
    </div>
  );
}
