import {act, cleanup, fireEvent, render, screen, setupUser, waitFor} from "@heroui/testing/helpers";

import {
  ImageCrop,
  clampPan,
  computeCoverScale,
  computeCropArea,
  renderCroppedImage,
} from "../../../src/components/image-crop";

describe("crop-utils", () => {
  it("computes cover scale for landscape, portrait, and invalid dimensions", () => {
    expect(computeCoverScale(800, 400, 200, 200)).toBe(0.5);
    expect(computeCoverScale(400, 800, 200, 200)).toBe(0.5);
    expect(computeCoverScale(1000, 500, 320, 180)).toBeCloseTo(0.36);
    expect(computeCoverScale(0, 100, 200, 200)).toBe(1);
  });

  it("clamps pan within zoomed image bounds", () => {
    // 800x400 in 200x200 -> baseScale = 0.5 -> 400x200 at zoom=1 -> maxX=100, maxY=0
    expect(clampPan({x: 150, y: 50}, 800, 400, 0.5, 1, 200, 200)).toEqual({x: 100, y: 0});
    expect(clampPan({x: -150, y: -50}, 800, 400, 0.5, 1, 200, 200)).toEqual({x: -100, y: 0});
    // At zoom=2 -> 800x400 -> maxX=300, maxY=100
    expect(clampPan({x: 250, y: -120}, 800, 400, 0.5, 2, 200, 200)).toEqual({x: 250, y: -100});
  });

  it("computes WYSIWYG crop area matching frame aspect ratio", () => {
    // 800x800 in 400x400 -> baseScale = 0.5
    expect(computeCropArea(800, 800, 0.5, 1, {x: 0, y: 0}, 400, 400)).toEqual({
      height: 800,
      width: 800,
      x: 0,
      y: 0,
    });

    // Zoom=2 -> center 400x400
    expect(computeCropArea(800, 800, 0.5, 2, {x: 0, y: 0}, 400, 400)).toEqual({
      height: 400,
      width: 400,
      x: 200,
      y: 200,
    });

    // Pan right by +100px at zoom=2 -> crop shifts left by 100 natural px
    expect(computeCropArea(800, 800, 0.5, 2, {x: 100, y: -50}, 400, 400)).toEqual({
      height: 400,
      width: 400,
      x: 100,
      y: 250,
    });

    // 16:9 rect frame preserves aspect ratio
    const rectArea = computeCropArea(1920, 1080, 320 / 1920, 1, {x: 0, y: 0}, 320, 180);

    expect(rectArea.width / rectArea.height).toBeCloseTo(16 / 9);
  });

  it("renders cropped image with WebP-to-PNG fallback and maxWidth constraint", async () => {
    const drawImage = vi.fn();
    const toBlob = vi.fn((cb: BlobCallback, type?: string) => {
      if (type === "image/webp") {
        cb(null);
      } else {
        cb(new Blob(["png"], {type: "image/png"}));
      }
    });

    const getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue({drawImage} as unknown as CanvasRenderingContext2D);
    const toBlobSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "toBlob")
      .mockImplementation(toBlob as unknown as typeof HTMLCanvasElement.prototype.toBlob);
    const createObjectURLSpy = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:cropped-test");

    const OriginalImage = globalThis.Image;

    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      crossOrigin: string | null = null;
      set src(_val: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;

    try {
      const result = await renderCroppedImage(
        "data:image/png;base64,AAA",
        {height: 400, width: 800, x: 10, y: 20},
        {fileName: "banner.webp", maxWidth: 400},
      );

      expect(drawImage).toHaveBeenCalledWith(
        expect.any(MockImage),
        10,
        20,
        800,
        400,
        0,
        0,
        400,
        200,
      );
      expect(result.file.type).toBe("image/png");
      expect(result.file.name).toBe("banner.png");
      expect(result.url).toBe("blob:cropped-test");
      expect(result.area).toEqual({height: 400, width: 800, x: 10, y: 20});
    } finally {
      globalThis.Image = OriginalImage;
      getContextSpy.mockRestore();
      toBlobSpy.mockRestore();
      createObjectURLSpy.mockRestore();
    }
  });
});

describe("ImageCrop", () => {
  let user: ReturnType<typeof setupUser>;

  beforeEach(() => {
    user = setupUser();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders modal, shape variants, zoom controls, keyboard pan/zoom, and reset", async () => {
    const onOpenChange = vi.fn();
    const onCropComplete = vi.fn();

    render(
      <ImageCrop
        isOpen
        shape="round"
        src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'/>"
        title="Crop avatar"
        onCropComplete={onCropComplete}
        onOpenChange={onOpenChange}
      />,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", {name: "Crop avatar"})).toBeInTheDocument();

    const frame = document.querySelector('[data-slot="image-crop-frame"]');

    expect(frame?.className).toContain("image-crop__frame--round");

    const img = screen.getByAltText("Crop preview") as HTMLImageElement;

    Object.defineProperty(img, "naturalWidth", {configurable: true, value: 400});
    Object.defineProperty(img, "naturalHeight", {configurable: true, value: 400});
    fireEvent.load(img);

    const zoomInBtn = screen.getByRole("button", {name: "Zoom in"});
    const resetBtn = screen.getByRole("button", {name: "Reset"});

    expect(resetBtn).toBeDisabled();

    await user.click(zoomInBtn);
    expect(img.style.transform).toContain("scale(1.1)");
    expect(resetBtn).toBeEnabled();

    const region = screen.getByRole("region", {name: "Image crop area"});

    fireEvent.keyDown(region, {key: "+"});
    expect(img.style.transform).toContain("scale(1.2)");

    await user.click(resetBtn);
    expect(img.style.transform).toContain("scale(1)");
    expect(resetBtn).toBeDisabled();
  });

  it("shows inline alert on image load error and keeps Save disabled", () => {
    render(
      <ImageCrop
        isOpen
        shape="rect"
        src="https://example.com/broken.png"
        onCropComplete={vi.fn()}
        onOpenChange={vi.fn()}
      />,
    );

    const frame = document.querySelector('[data-slot="image-crop-frame"]');

    expect(frame?.className).toContain("image-crop__frame--rect");

    const img = screen.getByAltText("Crop preview");

    fireEvent.error(img);

    expect(screen.getByRole("alert")).toHaveTextContent("Unable to load image.");
    expect(screen.getByRole("button", {name: "Save"})).toBeDisabled();
  });

  it("shows pending Save state, invokes onCropComplete, and closes modal", async () => {
    let resolveSave!: () => void;
    const onCropComplete = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSave = resolve;
        }),
    );
    const onOpenChange = vi.fn();

    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((cb) => {
      cb(new Blob(["webp"], {type: "image/webp"}));
    });
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:saved");

    const OriginalImage = globalThis.Image;

    class MockImage {
      onload: (() => void) | null = null;
      set src(_val: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;

    try {
      render(
        <ImageCrop
          isOpen
          src="data:image/png;base64,AAA"
          onCropComplete={onCropComplete}
          onOpenChange={onOpenChange}
        />,
      );

      const img = screen.getByAltText("Crop preview") as HTMLImageElement;

      Object.defineProperty(img, "naturalWidth", {configurable: true, value: 400});
      Object.defineProperty(img, "naturalHeight", {configurable: true, value: 400});
      fireEvent.load(img);

      const saveBtn = screen.getByRole("button", {name: "Save"});

      expect(saveBtn).toBeEnabled();
      await user.click(saveBtn);

      await waitFor(() => {
        expect(screen.getByRole("button", {name: "Saving..."})).toBeDisabled();
      });
      expect(onCropComplete).toHaveBeenCalledWith(
        expect.objectContaining({
          file: expect.any(File),
          url: "blob:saved",
        }),
      );

      await act(async () => {
        resolveSave();
      });

      await waitFor(() => {
        expect(onOpenChange).toHaveBeenCalledWith(false);
      });
    } finally {
      globalThis.Image = OriginalImage;
    }
  });
});
