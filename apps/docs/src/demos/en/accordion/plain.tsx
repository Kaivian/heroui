import {Accordion, ProgressBar} from "@heroui/react";

export function Plain() {
  return (
    <Accordion className="w-full max-w-md" variant="plain">
      <Accordion.Item id="uploads">
        <Accordion.Heading>
          <Accordion.Trigger>
            50% of free uploads used
            <Accordion.Indicator />
          </Accordion.Trigger>
        </Accordion.Heading>
        <ProgressBar aria-label="Free uploads" className="pb-4" value={50}>
          <ProgressBar.Track>
            <ProgressBar.Fill />
          </ProgressBar.Track>
        </ProgressBar>
        <Accordion.Panel>
          <Accordion.Body>90 of 180 minutes used.</Accordion.Body>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  );
}
