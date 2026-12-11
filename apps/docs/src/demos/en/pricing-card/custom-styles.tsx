import {Ticket} from "@gravity-ui/icons";
import {PricingCard} from "@heroui/react";

export function CustomStyles() {
  return (
    <PricingCard
      aria-label="Open Studios weekend pass"
      className="w-full max-w-sm gap-0 overflow-hidden rounded-xl border-accent bg-surface p-0 text-foreground"
    >
      <PricingCard.Header className="gap-4 bg-accent-soft p-6">
        <Ticket aria-hidden="true" className="size-8 -rotate-12" />
        <div>
          <PricingCard.Title className="font-serif text-4xl font-normal tracking-tight">
            Open Studios
          </PricingCard.Title>
          <p className="mt-1 text-sm">Weekend admission</p>
        </div>
      </PricingCard.Header>
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-dashed border-border px-6 py-4">
        <PricingCard.Price className="font-mono text-3xl">$48</PricingCard.Price>
        <PricingCard.Billing>One pass per person</PricingCard.Billing>
      </div>
      <PricingCard.Features className="gap-1 border-0 px-6 py-4 ps-10">
        <PricingCard.Feature>Both days of studio visits</PricingCard.Feature>
        <PricingCard.Feature>Artist talks and exhibitions</PricingCard.Feature>
      </PricingCard.Features>
    </PricingCard>
  );
}
