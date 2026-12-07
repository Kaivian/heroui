"use client";

import type {CSSProperties, ReactNode} from "react";

import {BatteryFull, Signal, Wifi} from "lucide-react";
import {useState} from "react";

export interface PhoneFrameProps {
  children: (portalContainer: HTMLElement | null) => ReactNode;
}

export function PhoneFrame({children}: PhoneFrameProps) {
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null);

  return (
    <div className="relative mx-auto h-[780px] w-[375px] max-w-full rounded-[3.25rem] bg-black p-3 shadow-2xl ring-1 ring-border">
      <div
        ref={setPortalContainer}
        className="relative flex h-full [transform:translateZ(0)] flex-col overflow-hidden rounded-[2.5rem] bg-background"
        style={{"--safe-bottom": "20px"} as CSSProperties}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-1/2 z-50 h-7 w-28 -translate-x-1/2 rounded-full bg-black"
        />

        <div
          aria-hidden="true"
          className="flex h-12 shrink-0 items-center justify-between px-7 text-sm font-semibold text-foreground select-none"
        >
          <span>9:41</span>
          <div className="flex items-center gap-1.5">
            <Signal className="size-4" />
            <Wifi className="size-4" />
            <BatteryFull className="size-4" />
          </div>
        </div>

        <div className="min-h-0 flex-1">{children(portalContainer)}</div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-1/2 z-50 h-1 w-32 -translate-x-1/2 rounded-full bg-foreground/80"
        />
      </div>
    </div>
  );
}
