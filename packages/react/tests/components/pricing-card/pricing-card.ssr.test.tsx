import {ssrSmoke} from "@heroui/testing/helpers";

import {PricingCard} from "@/components/pricing-card";

describe("PricingCard SSR", () => {
  it("renders the plan and billing terms through hydration", async () => {
    const {html} = await ssrSmoke(
      <PricingCard>
        <PricingCard.Title>Studio</PricingCard.Title>
        <PricingCard.Billing>144 Credits per year</PricingCard.Billing>
      </PricingCard>,
    );

    expect(html).toContain("144 Credits per year");
    expect(html).toContain('data-slot="pricing-card-title"');
  });
});
