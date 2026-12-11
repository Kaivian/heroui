import {render, screen, setupUser, within} from "@heroui/testing/helpers";
import {createRef} from "react";

import {PricingCard} from "@/components/pricing-card";

describe("PricingCard", () => {
  it("renders caller-defined pricing terms, heading levels, and features", () => {
    const ref = createRef<HTMLElement>();

    render(
      <PricingCard.Root ref={ref} aria-labelledby="plan" variant="featured">
        <PricingCard.Header>
          <PricingCard.Title id="plan" level={2}>
            Studio
          </PricingCard.Title>
        </PricingCard.Header>
        <PricingCard.Price>12 Credits per month</PricingCard.Price>
        <PricingCard.Billing>144 Credits for one year</PricingCard.Billing>
        <PricingCard.Features>
          <PricingCard.Feature>Unlimited projects</PricingCard.Feature>
        </PricingCard.Features>
      </PricingCard.Root>,
    );
    const card = screen.getByRole("article", {name: "Studio"});

    expect(card).toBe(ref.current);
    expect(card).toHaveClass("pricing-card--featured");
    expect(card).toHaveAttribute("data-slot", "pricing-card");
    expect(within(card).getByRole("heading", {level: 2}).parentElement).toHaveAttribute(
      "data-slot",
      "pricing-card-header",
    );
    expect(within(card).getByText("Studio")).toHaveAttribute("data-slot", "pricing-card-title");
    expect(within(card).getByText("12 Credits per month")).toHaveAttribute(
      "data-slot",
      "pricing-card-price",
    );
    expect(within(card).getByText("144 Credits for one year")).toHaveAttribute(
      "data-slot",
      "pricing-card-billing",
    );
    expect(within(card).getByRole("list")).toHaveAttribute("data-slot", "pricing-card-features");
    expect(within(card).getByRole("listitem")).toHaveTextContent("Unlimited projects");
    expect(within(card).getByRole("listitem")).toHaveAttribute("data-slot", "pricing-card-feature");
  });

  it("supports custom content, classes, and keyboard actions", async () => {
    const user = setupUser();
    const choose = vi.fn();

    render(
      <PricingCard className="studio-plan">
        <button onClick={choose}>Choose Studio</button>
      </PricingCard>,
    );
    expect(screen.getByRole("article")).toHaveClass("studio-plan");
    await user.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(choose).toHaveBeenCalledOnce();
  });
});
