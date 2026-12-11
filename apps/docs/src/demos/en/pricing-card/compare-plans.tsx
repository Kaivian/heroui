"use client";

import {Button, Modal, PricingCard} from "@heroui/react";

const plans = [
  {members: "1 editor", name: "Solo", price: 9, projects: "5 active projects"},
  {members: "5 editors", name: "Agency", price: 29, projects: "Unlimited projects"},
];

export function ComparePlans() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-3">
      {plans.map(({members, name, price, projects}) => (
        <PricingCard
          key={name}
          aria-label={name}
          variant={name === "Agency" ? "featured" : "default"}
        >
          <PricingCard.Title>{name}</PricingCard.Title>
          <PricingCard.Price>
            ${price}
            <span className="text-sm font-normal"> / month</span>
          </PricingCard.Price>
          <PricingCard.Features>
            <PricingCard.Feature>{projects}</PricingCard.Feature>
            <PricingCard.Feature>{members}</PricingCard.Feature>
          </PricingCard.Features>
          <Modal>
            <Button className="mt-auto" variant={name === "Agency" ? "primary" : "secondary"}>
              Review {name}
            </Button>
            <Modal.Backdrop>
              <Modal.Container>
                <Modal.Dialog>
                  <Modal.CloseTrigger />
                  <Modal.Header>
                    <Modal.Heading>{name} plan</Modal.Heading>
                  </Modal.Header>
                  <Modal.Body>
                    <p>
                      ${price} billed each month. Includes {projects.toLowerCase()} and{" "}
                      {members.toLowerCase()}.
                    </p>
                  </Modal.Body>
                  <Modal.Footer>
                    <Button slot="close">Back to plans</Button>
                  </Modal.Footer>
                </Modal.Dialog>
              </Modal.Container>
            </Modal.Backdrop>
          </Modal>
        </PricingCard>
      ))}
    </div>
  );
}
