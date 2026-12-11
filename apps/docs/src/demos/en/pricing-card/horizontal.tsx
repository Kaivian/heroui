import {PricingCard} from "@heroui/react";

export function Horizontal() {
  return (
    <div className="@container w-full max-w-2xl">
      <PricingCard
        aria-label="Archive export"
        className="gap-0 overflow-hidden rounded-xl p-0 @min-[28rem]:grid @min-[28rem]:grid-cols-[3fr_2fr]"
      >
        <div className="space-y-4 p-5">
          <PricingCard.Header>
            <PricingCard.Title>Archive export</PricingCard.Title>
            <p className="text-sm text-muted">A portable copy of your workspace</p>
          </PricingCard.Header>
          <PricingCard.Features className="gap-1 border-0 pt-0">
            <PricingCard.Feature>Original files and folder structure</PricingCard.Feature>
            <PricingCard.Feature>Download access for 30 days</PricingCard.Feature>
          </PricingCard.Features>
        </div>
        <div className="flex flex-col justify-center gap-1 border-t border-separator bg-surface-secondary p-5 @min-[28rem]:border-s @min-[28rem]:border-t-0">
          <PricingCard.Price>$24</PricingCard.Price>
          <PricingCard.Billing>One payment per export</PricingCard.Billing>
        </div>
      </PricingCard>
    </div>
  );
}
