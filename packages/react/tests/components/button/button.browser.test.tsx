import type {LoadingButtonProps} from "@/components/button";

import {render} from "@heroui/testing/browser";
import {vi} from "vitest";
import {page} from "vitest/browser";

import {LoadingButton} from "@/components/button";

import "@/styles.css";

describe("Button (browser)", () => {
  it("preserves idle width for an icon-only loading state followed by a done label", async () => {
    const fixture = (state: LoadingButtonProps["state"]) => (
      <LoadingButton
        aria-label="Save"
        icon="+"
        labels={{done: "Saved", idle: "Save this document"}}
        state={state}
      />
    );
    const view = await render(fixture("idle"));
    const button = page.getByRole("button", {name: "Save"}).element();
    const content = button.querySelector<HTMLElement>('[data-slot="loading-content"]')!;
    const initial = button.getBoundingClientRect();

    await view.rerender(fixture("loading"));
    const icon = button.querySelector("svg")!;

    expect(content.style.width).toBe(`${initial.width}px`);
    expect(
      button.querySelector('[aria-hidden="true"].button__loading-label--exit')?.textContent,
    ).toBe("Save this document");
    await expect
      .poll(() => {
        const bounds = icon.getBoundingClientRect();

        return bounds.left + bounds.width / 2;
      })
      .toBeCloseTo(initial.left + initial.width / 2, 0);

    await view.rerender(fixture("done"));
    expect(content.style.width).toBe(`${initial.width}px`);
    const svg = button.querySelector("svg")!;
    const path = svg.querySelector("path")!;

    await expect.poll(() => button.hasAttribute("data-drawing-check"), {timeout: 3000}).toBe(true);
    expect(content.style.width).toBe(`${initial.width}px`);
    expect(button.textContent).toBe("");
    await expect.poll(() => button.textContent, {timeout: 3000}).toBe("Saved");
    const drawn = parseFloat(path.style.strokeDasharray) - parseFloat(path.style.strokeDashoffset);

    expect(drawn).toBeCloseTo(path.getTotalLength(), 2);
    expect(svg.getAnimations()).toHaveLength(0);
    await expect.poll(() => button.getBoundingClientRect().width).toBeLessThan(initial.width);
  });

  it("keeps the loading speed until the circle reaches the check after early completion", async () => {
    const fixture = (state: LoadingButtonProps["state"]) => (
      <LoadingButton aria-label="Save" icon="+" state={state} />
    );
    const view = await render(fixture("loading"));
    const button = page.getByRole("button", {name: "Save"}).element();
    const path = button.querySelector("path")!;
    const circle = 16 * Math.PI;
    const head = () =>
      parseFloat(path.style.strokeDasharray) - parseFloat(path.style.strokeDashoffset);
    const sample = () =>
      new Promise<{distance: number; time: number}>((resolve) =>
        requestAnimationFrame((time) => resolve({distance: head(), time})),
      );

    await view.rerender(fixture("done"));
    const first = await sample();
    let last = first;

    while (last.time - first.time < 150) last = await sample();

    expect((last.distance - first.distance) / (last.time - first.time)).toBeCloseTo(
      circle / 1000,
      3,
    );
    expect(button).toHaveAttribute("data-pending", "true");
    await expect.poll(() => button.hasAttribute("data-pending"), {timeout: 3000}).toBe(false);
    expect(head()).toBeCloseTo(path.getTotalLength(), 2);
  });

  it("resizes loading content to its label and centers the icon when the label is empty", async () => {
    const fixture = (state: LoadingButtonProps["state"]) => (
      <LoadingButton
        aria-label="Save"
        icon={<span>+</span>}
        labels={{loading: "Saving your changes"}}
        state={state}
      />
    );
    const view = await render(fixture("idle"));
    const button = page.getByRole("button", {name: "Save"}).element();
    const width = () => button.getBoundingClientRect().width;
    const initial = width();

    await view.rerender(fixture("loading"));
    await expect.poll(width).toBeGreaterThan(initial + 10);
    await view.rerender(fixture("done"));
    await expect.poll(width, {timeout: 3000}).toBe(initial);
    const icon = button.querySelector("svg")!.getBoundingClientRect();
    const bounds = button.getBoundingClientRect();

    expect(icon.left + icon.width / 2).toBeCloseTo(bounds.left + bounds.width / 2, 0);
  });

  it("draws both strokes of the failure cross before completing", async () => {
    const onDone = vi.fn();
    const fixture = (state: LoadingButtonProps["state"], result?: LoadingButtonProps["result"]) => (
      <LoadingButton
        aria-label="Upload"
        icon="+"
        labels={{done: "Upload failed"}}
        result={result}
        state={state}
        onDoneAnimationComplete={onDone}
      />
    );
    const view = await render(fixture("loading"));
    const button = page.getByRole("button", {name: "Upload"}).element();

    await view.rerender(fixture("done", "failure"));
    const [first, second] = button.querySelectorAll<SVGPathElement>("svg path");

    expect(first).toBeDefined();
    expect(second).toBeDefined();
    await expect.poll(() => button.hasAttribute("data-drawing-cross"), {timeout: 3000}).toBe(true);
    expect(onDone).not.toHaveBeenCalled();
    expect(second!.style.visibility).toBe("hidden");
    await expect.poll(() => button.textContent, {timeout: 3000}).toBe("Upload failed");
    expect(getComputedStyle(second!).visibility).toBe("visible");
    expect(second!.style.strokeDasharray).toBe("");
    expect(first!.style.strokeDasharray).toBe("");
    expect(first!.style.strokeDashoffset).toBe("");
    const firstBounds = first!.getBBox();
    const secondBounds = second!.getBBox();

    expect([firstBounds.x, firstBounds.y, firstBounds.width, firstBounds.height]).toEqual([
      secondBounds.x,
      secondBounds.y,
      secondBounds.width,
      secondBounds.height,
    ]);
    expect(first!.getTotalLength()).toBeCloseTo(second!.getTotalLength(), 2);
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
