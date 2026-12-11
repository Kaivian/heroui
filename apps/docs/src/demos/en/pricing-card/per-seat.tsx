"use client";

import {Label, NumberField, PricingCard} from "@heroui/react";
import {useRef, useState} from "react";

import {AnimatedAmount} from "./animated-amount";

const seatPrice = 18;

export function PerSeat() {
  const [seats, setSeats] = useState(3);

  const input = useRef<HTMLInputElement>(null);

  function changeSeats(next: number) {
    setSeats(next);
    if (
      next === seats ||
      !Number.isFinite(next - seats) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    input.current?.getAnimations().forEach((animation) => animation.cancel());
    input.current?.animate(
      [
        {opacity: 0.4, transform: `translateY(${next > seats ? "0.45em" : "-0.45em"})`},
        {opacity: 1, transform: "translateY(0)"},
      ],
      {duration: 200, easing: "ease-out"},
    );
  }

  return (
    <PricingCard aria-label="Team workspace" className="w-full max-w-sm">
      <PricingCard.Header>
        <PricingCard.Title>Team workspace</PricingCard.Title>
        <PricingCard.Billing>${seatPrice} per seat, billed monthly</PricingCard.Billing>
      </PricingCard.Header>
      <NumberField maxValue={50} minValue={1} step={1} value={seats} onChange={changeSeats}>
        <Label>Team seats</Label>
        <NumberField.Group>
          <NumberField.DecrementButton />
          <NumberField.Input ref={input} className="w-full ps-2 text-start" />
          <NumberField.IncrementButton />
        </NumberField.Group>
      </NumberField>
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-separator pt-4">
        <span className="text-sm">Monthly total</span>
        <PricingCard.Price aria-live="polite" className="text-3xl">
          {Number.isFinite(seats) ? <AnimatedAmount value={seats * seatPrice} /> : "—"}
        </PricingCard.Price>
      </div>
    </PricingCard>
  );
}
