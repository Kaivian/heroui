import {render, screen} from "@heroui/testing/helpers";

import {
  TAlbum3D,
  TAmplify3D,
  TArtistStudio,
  TBenefits,
  TBenefits3D,
  TChord3D,
  TDistribute,
  TDistribute3D,
  TFans3D,
  TInsights3D,
  TLikes,
  TMaster3D,
  TMixset3D,
  TPlaylist3D,
  TProfile,
  TReplace3D,
  TRepost3D,
  TTrack3D,
  TTracks,
  TUNEPANE_ICON_SIZES,
  TUNEPANE_LOGO_SIZES,
  TUpload3D,
  TWatermark3D,
  TWhoToFollow,
  TunepaneCredit,
  TunepaneDjPro,
  TunepaneLogo,
  TunepanePro,
  TunepaneProducer,
} from "@/components/tunepane-icons";

describe("Tunepane icons", () => {
  it("renders TunepaneLogo with default 32px height, currentColor fill, and accent path", () => {
    render(<TunepaneLogo data-testid="tunepane-logo" />);

    const logo = screen.getByTestId("tunepane-logo");
    const paths = logo.querySelectorAll("path");

    expect(logo).toHaveAttribute("height", "32");
    expect(logo).not.toHaveAttribute("width");
    expect(logo).toHaveAttribute("fill", "currentColor");
    expect(logo).toHaveAttribute("aria-hidden", "true");
    expect(logo).toHaveAttribute("role", "presentation");
    expect(paths).toHaveLength(2);
    expect(paths[1]).toHaveAttribute("fill", "#73d1ea");
  });

  it("supports className, size, fill, accentFill, and accessibility overrides on TunepaneLogo", () => {
    render(
      <TunepaneLogo
        accentFill="#94d9de"
        aria-label="Tunepane"
        className="h-9"
        data-testid="tunepane-logo"
        fill="#f0f2f3"
        size={36}
      />,
    );

    const logo = screen.getByTestId("tunepane-logo");
    const paths = logo.querySelectorAll("path");

    expect(logo).toHaveAttribute("height", "36");
    expect(logo).toHaveAttribute("fill", "#f0f2f3");
    expect(logo).toHaveAttribute("role", "img");
    expect(logo).not.toHaveAttribute("aria-hidden");
    expect(logo.getAttribute("class")).toContain("h-9");
    expect(paths[1]).toHaveAttribute("fill", "#94d9de");
  });

  it("renders TunepaneCredit with default 16px size and currentColor fill", () => {
    render(<TunepaneCredit data-testid="credit-icon" />);

    const icon = screen.getByTestId("credit-icon");

    expect(icon).toHaveAttribute("width", "16");
    expect(icon).toHaveAttribute("height", "16");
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

  it("renders the Tunepane 3D icons with unified default 16px size, fill='none', and expected viewBox", () => {
    const icons3D = [
      ["TInsights3D", TInsights3D, "0 0 75 72"],
      ["TFans3D", TFans3D, "0 0 67 62"],
      ["TUpload3D", TUpload3D, "0 0 69 72"],
      ["TBenefits3D", TBenefits3D, "0 0 32 28"],
      ["TAmplify3D", TAmplify3D, "0 0 32 50"],
      ["TReplace3D", TReplace3D, "0 0 57 61"],
      ["TDistribute3D", TDistribute3D, "0 0 60 60"],
      ["TMaster3D", TMaster3D, "0 0 53 62"],
      ["TRepost3D", TRepost3D, "0 0 56 64"],
      ["TTrack3D", TTrack3D, "0 0 64 58"],
      ["TAlbum3D", TAlbum3D, "0 0 62 47"],
      ["TPlaylist3D", TPlaylist3D, "0 0 62 52"],
      ["TMixset3D", TMixset3D, "0 0 49 51"],
      ["TWatermark3D", TWatermark3D, "0 0 43 51"],
      ["TChord3D", TChord3D, "0 0 55 50"],
    ] as const;

    for (const [name, Icon, viewBox] of icons3D) {
      render(<Icon data-testid={`icon-3d-${name}`} />);

      const icon = screen.getByTestId(`icon-3d-${name}`);

      expect(icon).toHaveAttribute("width", "16");
      expect(icon).toHaveAttribute("height", "16");
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(icon).toHaveAttribute("fill", "none");
      expect(icon).toHaveAttribute("viewBox", viewBox);
      expect(icon.querySelectorAll("path").length).toBeGreaterThanOrEqual(1);
    }
  });

  it("replaces hardcoded #181B1F colors with currentColor on TUpload3D", () => {
    render(<TUpload3D data-testid="upload-icon" />);

    const icon = screen.getByTestId("upload-icon");

    expect(icon.innerHTML).not.toMatch(/181b1f/i);
  });

  it.each([
    ["TInsights3D", TInsights3D],
    ["TFans3D", TFans3D],
    ["TUpload3D", TUpload3D],
    ["TBenefits3D", TBenefits3D],
    ["TAmplify3D", TAmplify3D],
    ["TReplace3D", TReplace3D],
    ["TDistribute3D", TDistribute3D],
    ["TMaster3D", TMaster3D],
    ["TRepost3D", TRepost3D],
    ["TTrack3D", TTrack3D],
    ["TAlbum3D", TAlbum3D],
    ["TPlaylist3D", TPlaylist3D],
    ["TMixset3D", TMixset3D],
    ["TWatermark3D", TWatermark3D],
    ["TChord3D", TChord3D],
  ] as const)("uses no hardcoded hex colors on %s", (name, Icon) => {
    render(<Icon data-testid={`hex-check-${name}`} />);

    const icon = screen.getByTestId(`hex-check-${name}`);

    expect(icon.innerHTML).not.toMatch(/#[0-9a-f]{3,8}/i);
  });

  it("supports semantic size tokens across 2D, badge, 3D, credit, and logo icons", () => {
    const tokens = ["xs", "sm", "md", "lg", "xl", "2xl"] as const;

    for (const token of tokens) {
      render(
        <>
          <TProfile data-testid={`nav-${token}`} size={token} />
          <TunepanePro data-testid={`badge-${token}`} size={token} />
          <TTrack3D data-testid={`3d-${token}`} size={token} />
          <TunepaneCredit data-testid={`credit-${token}`} size={token} />
          <TunepaneLogo data-testid={`logo-${token}`} size={token} />
        </>,
      );

      expect(screen.getByTestId(`nav-${token}`)).toHaveAttribute(
        "width",
        String(TUNEPANE_ICON_SIZES[token]),
      );
      expect(screen.getByTestId(`nav-${token}`)).toHaveAttribute(
        "height",
        String(TUNEPANE_ICON_SIZES[token]),
      );
      expect(screen.getByTestId(`badge-${token}`)).toHaveAttribute(
        "width",
        String(TUNEPANE_ICON_SIZES[token]),
      );
      expect(screen.getByTestId(`3d-${token}`)).toHaveAttribute(
        "width",
        String(TUNEPANE_ICON_SIZES[token]),
      );
      expect(screen.getByTestId(`3d-${token}`)).toHaveAttribute(
        "height",
        String(TUNEPANE_ICON_SIZES[token]),
      );
      expect(screen.getByTestId(`credit-${token}`)).toHaveAttribute(
        "width",
        String(TUNEPANE_ICON_SIZES[token]),
      );
      expect(screen.getByTestId(`logo-${token}`)).toHaveAttribute(
        "height",
        String(TUNEPANE_LOGO_SIZES[token]),
      );
    }
  });

  it("allows Tailwind utility classes like size-5 to customize both 2D and 3D icons", () => {
    render(
      <>
        <TProfile className="size-5 text-accent" data-testid="tw-2d" />
        <TTrack3D className="size-5 text-foreground" data-testid="tw-3d" />
      </>,
    );

    const icon2d = screen.getByTestId("tw-2d");
    const icon3d = screen.getByTestId("tw-3d");

    expect(icon2d.getAttribute("class")).toContain("size-5");
    expect(icon3d.getAttribute("class")).toContain("size-5");
    expect(icon2d).not.toHaveAttribute("style");
    expect(icon3d).not.toHaveAttribute("style");
  });

  it("supports custom CSS size strings and explicit width/height overrides", () => {
    render(
      <>
        <TTracks data-testid="css-size" size="1.5rem" />
        <TAlbum3D data-testid="wh-override" height={42} size="sm" width={54} />
      </>,
    );

    const cssSized = screen.getByTestId("css-size");
    const overridden = screen.getByTestId("wh-override");

    expect(cssSized).toHaveAttribute("width", "1.5rem");
    expect(cssSized).toHaveAttribute("height", "1.5rem");
    expect(overridden).toHaveAttribute("width", "54");
    expect(overridden).toHaveAttribute("height", "42");
  });

  it("supports safe color and fill customization across 3D, badge, nav, and logo icons", () => {
    render(
      <>
        <TChord3D data-testid="chord-fill" fill="#73d1ea" />
        <TChord3D color="#94d9de" data-testid="chord-color" />
        <TChord3D data-testid="chord-fill-none" fill="none" />
        <TunepanePro color="currentColor" data-testid="pro-color" />
        <TProfile color="#73d1ea" data-testid="profile-color" />
        <TunepaneLogo color="#94d9de" data-testid="logo-color" />
      </>,
    );

    const chordFill = screen.getByTestId("chord-fill");
    const chordColor = screen.getByTestId("chord-color");
    const chordNone = screen.getByTestId("chord-fill-none");

    expect(chordFill).toHaveAttribute("fill", "none");
    expect(chordFill).toHaveAttribute("color", "#73d1ea");
    expect(chordColor).toHaveAttribute("fill", "none");
    expect(chordColor).toHaveAttribute("color", "#94d9de");
    expect(chordNone).toHaveAttribute("fill", "none");
    expect(chordNone).not.toHaveAttribute("color");

    expect(screen.getByTestId("pro-color")).toHaveAttribute("fill", "currentColor");
    expect(screen.getByTestId("profile-color")).toHaveAttribute("fill", "#73d1ea");
    expect(screen.getByTestId("logo-color")).toHaveAttribute("fill", "#94d9de");
  });

  it("supports aria-label and role='img' on Tunepane 3D icons", () => {
    render(<TInsights3D aria-label="Insights" data-testid="insights-labeled" />);

    const icon = screen.getByTestId("insights-labeled");

    expect(icon).toHaveAttribute("role", "img");
    expect(icon).not.toHaveAttribute("aria-hidden");
  });

  it("assigns unique clipPath ids when rendering two copies of TInsights3D", () => {
    render(
      <>
        <TInsights3D data-testid="insights-first" />
        <TInsights3D data-testid="insights-second" />
      </>,
    );

    const first = screen.getByTestId("insights-first");
    const second = screen.getByTestId("insights-second");
    const firstClip = first.querySelector("clipPath");
    const secondClip = second.querySelector("clipPath");
    const firstGroup = first.querySelector("g[clip-path]");
    const secondGroup = second.querySelector("g[clip-path]");

    expect(firstClip?.id).toBeTruthy();
    expect(secondClip?.id).toBeTruthy();
    expect(firstClip?.id).not.toBe(secondClip?.id);
    expect(firstGroup).toHaveAttribute("clip-path", `url(#${firstClip?.id})`);
    expect(secondGroup).toHaveAttribute("clip-path", `url(#${secondClip?.id})`);
  });
});
