import {render} from "@heroui/testing/browser";
import {page, userEvent} from "vitest/browser";

import {TunepaneNavigationBar} from "@/components/tunepane-navigation-bar";

import "@/styles.css";

describe("TunepaneNavigationBar (browser)", () => {
  it("switches from keyboard focus to the hovered Utils action", async () => {
    const onAction = vi.fn();
    const watermark = page.getByRole("menuitem", {name: "Watermark"});
    const chordAnalysis = page.getByRole("menuitem", {name: "Chord Analysis"});

    await render(<TunepaneNavigationBar layout="desktop" onAction={onAction} />);
    await page.getByRole("button", {name: "Utils"}).click();
    await userEvent.tab();
    await expect.element(watermark).toHaveFocus();
    await userEvent.tab();
    await expect.element(chordAnalysis).toHaveFocus();
    await expect.element(chordAnalysis).toHaveAttribute("data-focus-visible", "true");
    const root = document.documentElement;
    const previousTheme = root.dataset["designTheme"];

    try {
      root.dataset["designTheme"] = "tunepane";
      const background = (item: typeof watermark) =>
        getComputedStyle(item.element()).backgroundColor;
      const idle = background(watermark);

      for (const item of [watermark, chordAnalysis, watermark]) {
        await item.hover();
        await expect.element(item).toHaveFocus();
        await expect.poll(() => getComputedStyle(item.element()).outlineStyle).toBe("none");
        await expect.poll(() => background(item)).not.toBe(idle);
        const other = item === watermark ? chordAnalysis : watermark;

        await expect.poll(() => background(other)).toBe(idle);
      }
      await userEvent.tab();
      await expect.element(chordAnalysis).toHaveFocus();
      await expect.poll(() => getComputedStyle(chordAnalysis.element()).outlineStyle).toBe("solid");
      await chordAnalysis.hover();
      await watermark.hover();
    } finally {
      if (previousTheme === undefined) delete root.dataset["designTheme"];
      else root.dataset["designTheme"] = previousTheme;
    }
    await expect.element(chordAnalysis).not.toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onAction).toHaveBeenCalledExactlyOnceWith("Watermark");
  });

  it("supports clicking a menu item without showing keyboard focus on hover", async () => {
    const onAction = vi.fn();
    const watermark = page.getByRole("menuitem", {name: "Watermark"});
    const chordAnalysis = page.getByRole("menuitem", {name: "Chord Analysis"});

    await render(<TunepaneNavigationBar layout="desktop" onAction={onAction} />);
    await page.getByRole("button", {name: "Utils"}).click();
    await watermark.hover();
    await chordAnalysis.hover();
    await expect.element(chordAnalysis).not.toHaveAttribute("data-focus-visible", "true");
    await chordAnalysis.click();
    expect(onAction).toHaveBeenCalledExactlyOnceWith("Chord Analysis");
  });

  it("supports Tab and Shift+Tab across More sections", async () => {
    await render(
      <TunepaneNavigationBar signedIn layout="desktop" moreGroups={[["Settings"], ["Sign out"]]} />,
    );
    await page.getByRole("button", {name: "More options"}).click();
    await userEvent.tab();
    await userEvent.tab();
    const signOut = page.getByRole("menuitem", {name: "Sign out"});

    await expect.element(signOut).toHaveFocus();
    await expect.element(signOut).toHaveClass("menu-item--danger");
    await userEvent.tab();
    await expect.element(page.getByRole("menuitem", {name: "Settings"})).toHaveFocus();
    await userEvent.tab({shift: true});
    await expect.element(signOut).toHaveFocus();
    await userEvent.tab({shift: true});
    await expect.element(page.getByRole("menuitem", {name: "Settings"})).toHaveFocus();
  });

  it("aligns notification and message icons with their timestamps", async () => {
    await render(
      <TunepaneNavigationBar
        signedIn
        layout="desktop"
        messages={{
          items: [{date: "Today", id: "1", preview: "Hello", sender: "Kai", verified: true}],
        }}
        notifications={{
          items: [
            {
              actor: "Kai",
              actorAvatarUrl: "",
              id: "1",
              initialFollowing: false,
              time: "Today",
              type: "follow",
            },
          ],
        }}
      />,
    );
    for (const name of ["Notifications", "Messages"]) {
      await page.getByRole("button", {name, exact: true}).click();
      const dialog = page.getByRole("dialog", {name});

      await expect.element(dialog.getByText("Today")).toBeVisible();
      const icon = dialog.element().querySelector('[data-inbox-part="icon"] svg')!;
      const time = dialog.element().querySelector('[data-inbox-part="time"]')!;
      const center = (element: Element) => {
        const {bottom, top} = element.getBoundingClientRect();

        return (top + bottom) / 2;
      };

      expect(Math.abs(center(icon) - center(time))).toBeLessThanOrEqual(1);
      await dialog.getByRole("button", {name: /View all/}).click();
    }
  });

  it("renders the logo, tabs, search and account controls on one row on wide screens", async () => {
    const {innerHeight, innerWidth} = window;

    try {
      await page.viewport(1440, 900);
      await render(<TunepaneNavigationBar />);

      const nav = page.getByRole("navigation", {name: "Tunepane"});
      const controls = [
        nav.getByRole("button", {name: "Tunepane home"}),
        nav.getByRole("tab", {name: "Discover"}),
        nav.getByRole("button", {name: "Utils"}),
        nav.getByRole("searchbox"),
        nav.getByRole("button", {name: "Sign in"}),
        nav.getByRole("button", {name: "More options"}),
      ];
      const bounds = controls.map((control) => control.element().getBoundingClientRect());
      const rowTop = Math.max(...bounds.map(({top}) => top));
      const rowBottom = Math.min(...bounds.map(({bottom}) => bottom));

      expect(rowTop).toBeLessThan(rowBottom);
      for (const [index, rect] of bounds.entries()) {
        expect(rect.width).toBeGreaterThan(0);
        if (index > 0) expect(rect.left).toBeGreaterThanOrEqual(bounds[index - 1]!.right);
      }
    } finally {
      await page.viewport(innerWidth, innerHeight);
    }
  });

  it("supports resizing with a selected tab and an open inbox", async () => {
    const original = {height: window.innerHeight, width: window.innerWidth};
    const message = {date: "Today", id: "mix", preview: "Your mix is ready", sender: "Alex"};
    const onSelect = vi.fn();
    const onInboxOpen = vi.fn();

    try {
      await page.viewport(1280, 800);
      await render(
        <TunepaneNavigationBar
          messages={{items: [message], onSelect}}
          user={{name: "Kai", slug: "kai"}}
          onInboxOpen={onInboxOpen}
        />,
      );
      await page.getByRole("tab", {name: "Library"}).click();
      await page.getByRole("button", {name: "Messages"}).click();
      await expect.element(page.getByRole("dialog", {name: "Messages"})).toBeVisible();

      await page.viewport(390, 800);
      await expect
        .element(page.getByRole("button", {name: "Library"}))
        .toHaveAttribute("aria-current", "page");
      await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
      const bar = page.getByRole("navigation", {name: "Primary"}).element();

      expect(Math.abs(bar.getBoundingClientRect().bottom - window.innerHeight)).toBeLessThan(1);
      await page.getByRole("button", {name: "Messages"}).click();
      await page.getByRole("button", {name: /Your mix is ready/}).click();
      expect(onInboxOpen.mock.calls).toEqual([["messages"], ["messages"]]);
      expect(onSelect).toHaveBeenCalledExactlyOnceWith(message);
      await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();

      await page.viewport(1280, 800);
      await expect
        .element(page.getByRole("tab", {name: "Library"}))
        .toHaveAttribute("aria-selected", "true");
    } finally {
      await page.viewport(original.width, original.height);
    }
  });
});
