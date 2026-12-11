import {render, screen, waitFor} from "@heroui/testing/helpers";
import {createRef} from "react";
import {afterEach, describe, expect, it, vi} from "vitest";

import {
  Banner,
  extractDominantGradient,
  generateDeterministicGradient,
  gradientFromAvatarPixels,
} from "@/components/banner";

describe("Banner", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders compound slots, BEM classes, and default variants", () => {
    render(
      <Banner data-testid="banner">
        <Banner.Image alt="Cover" data-testid="banner-image" src="https://example.com/cover.jpg" />
        <Banner.Actions data-testid="banner-actions">
          <button type="button">Edit</button>
        </Banner.Actions>
        <Banner.Content data-testid="banner-content">
          <span>Profile Header</span>
        </Banner.Content>
      </Banner>,
    );

    const root = screen.getByTestId("banner");
    const image = screen.getByTestId("banner-image");
    const actions = screen.getByTestId("banner-actions");
    const content = screen.getByTestId("banner-content");

    expect(root).toHaveAttribute("data-slot", "banner");
    expect(root).toHaveClass("banner", "banner--md", "banner--radius-none");
    expect(image).toHaveAttribute("data-slot", "banner-image");
    expect(image).toHaveClass("banner__image");
    expect(actions).toHaveAttribute("data-slot", "banner-actions");
    expect(actions).toHaveClass("banner__actions");
    expect(content).toHaveAttribute("data-slot", "banner-content");
    expect(content).toHaveClass("banner__content");
  });

  it("supports size and radius variants and forwards refs", () => {
    const rootRef = createRef<HTMLDivElement>();
    const imageRef = createRef<HTMLImageElement>();
    const actionsRef = createRef<HTMLDivElement>();
    const contentRef = createRef<HTMLDivElement>();

    render(
      <Banner ref={rootRef} hasImage data-testid="banner" radius="lg" size="sm">
        <Banner.Image ref={imageRef} showScrim alt="Cover" src="https://example.com/cover.jpg" />
        <Banner.Actions ref={actionsRef} isVisible showOnHover>
          <button type="button">Edit</button>
        </Banner.Actions>
        <Banner.Content ref={contentRef}>Content</Banner.Content>
      </Banner>,
    );

    const root = screen.getByTestId("banner");

    expect(root).toHaveClass("banner", "banner--sm", "banner--radius-lg");
    expect(root).toHaveAttribute("data-has-image", "true");
    expect(rootRef.current).toBeInstanceOf(HTMLDivElement);
    expect(imageRef.current).toBeInstanceOf(HTMLImageElement);
    expect(actionsRef.current).toBeInstanceOf(HTMLDivElement);
    expect(contentRef.current).toBeInstanceOf(HTMLDivElement);
    expect(actionsRef.current).toHaveAttribute("data-show-on-hover", "true");
    expect(actionsRef.current).toHaveAttribute("data-visible", "true");
    expect(root.querySelector('[data-slot="banner-scrim"]')).toHaveClass("banner__scrim");
  });

  it("computes 95deg gradient from avatar pixels with exact stop math", () => {
    // Two opaque pixels of rgb(100, 150, 200) and one transparent pixel (ignored)
    const pixels = new Uint8ClampedArray([100, 150, 200, 255, 100, 150, 200, 255, 0, 0, 0, 0]);

    const gradient = gradientFromAvatarPixels(pixels);

    // dark: 0.62 -> (62, 93, 124)
    // mid: 0.92 -> (92, 138, 184)
    // light: +(255-v)*0.34 -> (153, 186, 219)
    expect(gradient).toBe(
      "linear-gradient(95deg, rgb(62, 93, 124) 0%, rgb(92, 138, 184) 48%, rgb(153, 186, 219) 100%)",
    );
  });

  it("generates deterministic gradients from seeds", () => {
    const first = generateDeterministicGradient("tunepane-user-1");
    const second = generateDeterministicGradient("tunepane-user-1");
    const other = generateDeterministicGradient("tunepane-user-2");

    expect(first).toBe(second);
    expect(first).not.toBe(other);
    expect(first).toMatch(/^linear-gradient\(95deg, rgb\(/);
  });

  it("extracts dominant gradient from image pixels and falls back to ambient blur + scrim on CORS error", async () => {
    const corsErrorImage = "https://cdn.example.com/blocked-avatar.png";

    class MockImage {
      crossOrigin: string | null = null;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        queueMicrotask(() => {
          this.onload?.();
        });
      }
    }

    vi.stubGlobal("Image", MockImage);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: vi.fn(),
      getImageData: () => {
        throw new DOMException("Tainted canvas", "SecurityError");
      },
    } as unknown as CanvasRenderingContext2D);

    await expect(extractDominantGradient(corsErrorImage, "seed-1")).rejects.toThrow();

    render(
      <Banner
        data-testid="banner-cors"
        dominantColorFrom={corsErrorImage}
        fallbackGradient="linear-gradient(95deg, rgb(10, 20, 30) 0%, rgb(40, 50, 60) 100%)"
      />,
    );

    await waitFor(() => {
      const root = screen.getByTestId("banner-cors");
      const ambient = root.querySelector('[data-slot="banner-ambient"]');
      const scrim = root.querySelector('[data-slot="banner-scrim"]');

      expect(ambient).toHaveClass("banner__ambient");
      expect(ambient).toHaveAttribute("src", corsErrorImage);
      expect(scrim).toHaveClass("banner__scrim");
    });
  });

  it("applies extracted dominant gradient when image sampling succeeds", async () => {
    const dataUri = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'/>";

    class MockImage {
      crossOrigin: string | null = null;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        queueMicrotask(() => {
          this.onload?.();
        });
      }
    }

    vi.stubGlobal("Image", MockImage);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: vi.fn(),
      getImageData: () => ({
        data: new Uint8ClampedArray([100, 150, 200, 255]),
      }),
    } as unknown as CanvasRenderingContext2D);

    render(<Banner data-testid="banner-ok" dominantColorFrom={dataUri} />);

    await waitFor(() => {
      const root = screen.getByTestId("banner-ok");

      expect(root.style.background).toContain("linear-gradient(95deg");
      expect(root.querySelector('[data-slot="banner-ambient"]')).toBeNull();
    });
  });
});
