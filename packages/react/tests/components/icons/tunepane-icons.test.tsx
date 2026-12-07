import {render, screen} from "@heroui/testing/helpers";

import {
  TArtistStudio,
  TBenefits,
  TDistribute,
  TLikes,
  TProfile,
  TTracks,
  TWhoToFollow,
  TunepaneCredit,
  TunepaneDjPro,
  TunepanePro,
  TunepaneProducer,
} from "@/components/tunepane-icons";

describe("Tunepane icons", () => {
  it("renders TunepaneCredit with default 28px size and currentColor fill", () => {
    render(<TunepaneCredit data-testid="credit-icon" />);

    const icon = screen.getByTestId("credit-icon");

    expect(icon).toHaveAttribute("width", "28");
    expect(icon).toHaveAttribute("height", "28");
    expect(icon).toHaveAttribute("fill", "currentColor");
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("supports className, size, width/height, and accessibility overrides", () => {
    render(
      <TunepaneCredit
        aria-label="Tunepane Credit"
        className="size-10 text-accent"
        data-testid="credit-icon"
        fill="#73d1ea"
        size={40}
      />,
    );

    const icon = screen.getByTestId("credit-icon");

    expect(icon).toHaveAttribute("width", "40");
    expect(icon).toHaveAttribute("height", "40");
    expect(icon).toHaveAttribute("fill", "#73d1ea");
    expect(icon).toHaveAttribute("role", "img");
    expect(icon).not.toHaveAttribute("aria-hidden");
    expect(icon.getAttribute("class")).toContain("size-10");
    expect(icon.getAttribute("class")).toContain("text-accent");
  });

  it("renders TunepanePro with default 16px size and gold fill", () => {
    render(<TunepanePro data-testid="pro-icon" />);

    const icon = screen.getByTestId("pro-icon");

    expect(icon).toHaveAttribute("width", "16");
    expect(icon).toHaveAttribute("height", "16");
    expect(icon).toHaveAttribute("fill", "#CFB25D");
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("supports prop overrides on TunepanePro", () => {
    render(
      <TunepanePro
        aria-label="Tunepane Pro"
        className="size-8"
        data-testid="pro-icon"
        fill="currentColor"
        size={32}
      />,
    );

    const icon = screen.getByTestId("pro-icon");

    expect(icon).toHaveAttribute("width", "32");
    expect(icon).toHaveAttribute("height", "32");
    expect(icon).toHaveAttribute("fill", "currentColor");
    expect(icon).toHaveAttribute("role", "img");
    expect(icon).not.toHaveAttribute("aria-hidden");
    expect(icon.getAttribute("class")).toContain("size-8");
  });

  it("renders TunepaneDjPro with default 16px size and cyan fill", () => {
    render(<TunepaneDjPro data-testid="dj-pro-icon" />);

    const icon = screen.getByTestId("dj-pro-icon");

    expect(icon).toHaveAttribute("width", "16");
    expect(icon).toHaveAttribute("height", "16");
    expect(icon).toHaveAttribute("fill", "#4BC8E8");
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("supports prop overrides on TunepaneDjPro", () => {
    render(
      <TunepaneDjPro
        aria-label="DJ Pro"
        className="size-7"
        data-testid="dj-pro-icon"
        fill="currentColor"
        size={28}
      />,
    );

    const icon = screen.getByTestId("dj-pro-icon");

    expect(icon).toHaveAttribute("width", "28");
    expect(icon).toHaveAttribute("height", "28");
    expect(icon).toHaveAttribute("fill", "currentColor");
    expect(icon).toHaveAttribute("role", "img");
    expect(icon).not.toHaveAttribute("aria-hidden");
    expect(icon.getAttribute("class")).toContain("size-7");
  });

  it("renders TunepaneProducer with default 16px size and violet fill", () => {
    render(<TunepaneProducer data-testid="producer-icon" />);

    const icon = screen.getByTestId("producer-icon");

    expect(icon).toHaveAttribute("width", "16");
    expect(icon).toHaveAttribute("height", "16");
    expect(icon).toHaveAttribute("fill", "#A78BFA");
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("supports prop overrides on TunepaneProducer", () => {
    render(
      <TunepaneProducer
        aria-label="Producer"
        className="size-6"
        data-testid="producer-icon"
        fill="currentColor"
        size={24}
      />,
    );

    const icon = screen.getByTestId("producer-icon");

    expect(icon).toHaveAttribute("width", "24");
    expect(icon).toHaveAttribute("height", "24");
    expect(icon).toHaveAttribute("fill", "currentColor");
    expect(icon).toHaveAttribute("role", "img");
    expect(icon).not.toHaveAttribute("aria-hidden");
    expect(icon.getAttribute("class")).toContain("size-6");
  });

  it.each([
    ["TProfile", TProfile],
    ["TArtistStudio", TArtistStudio],
    ["TLikes", TLikes],
    ["TWhoToFollow", TWhoToFollow],
    ["TBenefits", TBenefits],
    ["TTracks", TTracks],
    ["TDistribute", TDistribute],
  ] as const)(
    "renders %s navigation icon with default 16px size and currentColor",
    (name, Icon) => {
      render(<Icon data-testid={`nav-${name}`} />);

      const icon = screen.getByTestId(`nav-${name}`);

      expect(icon).toHaveAttribute("width", "16");
      expect(icon).toHaveAttribute("height", "16");
      expect(icon).toHaveAttribute("fill", "currentColor");
      expect(icon).toHaveAttribute("aria-hidden", "true");
    },
  );

  it("supports prop overrides on T* navigation icons", () => {
    render(
      <TTracks
        aria-label="Tracks"
        className="size-5 text-accent"
        data-testid="nav-tracks-override"
        fill="#94d9de"
        size={20}
      />,
    );

    const icon = screen.getByTestId("nav-tracks-override");

    expect(icon).toHaveAttribute("width", "20");
    expect(icon).toHaveAttribute("height", "20");
    expect(icon).toHaveAttribute("fill", "#94d9de");
    expect(icon).toHaveAttribute("role", "img");
    expect(icon).not.toHaveAttribute("aria-hidden");
    expect(icon.getAttribute("class")).toContain("size-5");
  });
});
