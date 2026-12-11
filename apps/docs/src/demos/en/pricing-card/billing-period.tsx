"use client";

import {PricingCard, ToggleButton, ToggleButtonGroup} from "@heroui/react";
import {useState} from "react";

import {AnimatedAmount} from "./animated-amount";

const monthlyPrice = 15;
const annualTotal = 144;

export function BillingPeriod() {
  const [annual, setAnnual] = useState(true);

  return (
    <PricingCard aria-label="Cloud storage" className="w-full max-w-sm">
      <PricingCard.Header>
        <PricingCard.Title>Cloud storage</PricingCard.Title>
        <p className="text-sm text-muted">1 TB of private storage</p>
      </PricingCard.Header>
      <ToggleButtonGroup
        disallowEmptySelection
        aria-label="Billing period"
        selectedKeys={[annual ? "annual" : "monthly"]}
        selectionMode="single"
        size="sm"
        onSelectionChange={(keys) => setAnnual(keys.has("annual"))}
      >
        <ToggleButton id="monthly">Monthly</ToggleButton>
        <ToggleButton id="annual">Annual</ToggleButton>
      </ToggleButtonGroup>
      <div aria-atomic="true" aria-live="polite" className="space-y-1">
        <PricingCard.Price>
          <AnimatedAmount value={annual ? annualTotal / 12 : monthlyPrice} />
          <span className="text-sm font-normal"> / month</span>
        </PricingCard.Price>
        <PricingCard.Billing>
          <AnimatedAmount value={annual ? annualTotal : monthlyPrice} />{" "}
          {annual
            ? `billed annually · Save $${monthlyPrice * 12 - annualTotal} a year`
            : "billed monthly"}
        </PricingCard.Billing>
      </div>
    </PricingCard>
  );
}
