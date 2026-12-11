import {act, fireEvent, render, screen} from "@heroui/testing/helpers";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";

import {Waveform} from "@/components/waveform";

const SAMPLE_PEAKS = [0.2, 0.5, 0.9, 0.7, 0.4, 0.8, 0.6, 0.3];

function createCanvasMock() {
  const fillColors: string[] = [];
  let currentFillStyle = "";

  const mock = {
    beginPath: vi.fn(),
    clearRect: vi.fn(),
    createLinearGradient: vi.fn(() => ({
      addColorStop: vi.fn(),
    })),
    drawImage: vi.fn(),
    fill: vi.fn(() => {
      fillColors.push(currentFillStyle);
    }),
    fillColors,
    fillRect: vi.fn(),
    get fillStyle() {
      return currentFillStyle;
    },
    set fillStyle(value: string) {
      currentFillStyle = value;
    },
    fillText: vi.fn(),
    font: "",
    imageSmoothingEnabled: true,
    lineTo: vi.fn(),
    lineWidth: 1,
    moveTo: vi.fn(),
    rect: vi.fn(),
    roundRect: vi.fn(),
    setLineDash: vi.fn(),
    stroke: vi.fn(),
    strokeStyle: "",
    textAlign: "start",
  };

  return mock;
}

describe("Waveform", () => {
  let canvasMock: ReturnType<typeof createCanvasMock>;

  beforeEach(() => {
    canvasMock = createCanvasMock();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        disconnect() {}
        observe() {}
      },
    );
    if (typeof PointerEvent === "undefined") {
      vi.stubGlobal("PointerEvent", MouseEvent);
    }
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      canvasMock as unknown as CanvasRenderingContext2D,
    );
    vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue({
      bottom: 64,
      height: 64,
      left: 0,
      right: 300,
      toJSON: () => ({}),
      top: 0,
      width: 300,
      x: 0,
      y: 0,
    } as DOMRect);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders compound slots, BEM classes, and custom width", () => {
    render(
      <Waveform
        isPlaying
        color="success"
        data-testid="waveform-root"
        duration={180}
        progress={50}
        samples={SAMPLE_PEAKS}
        size="lg"
        variant="mirrored"
        width={420}
      >
        <Waveform.Header data-testid="waveform-header">
          <span>Track Title</span>
        </Waveform.Header>
        <Waveform.Track data-testid="waveform-track" />
        <Waveform.Time data-testid="waveform-time" />
        <Waveform.Controls data-testid="waveform-controls">
          <button type="button">Play</button>
        </Waveform.Controls>
      </Waveform>,
    );

    const root = screen.getByTestId("waveform-root");
    const header = screen.getByTestId("waveform-header");
    const track = screen.getByTestId("waveform-track");
    const time = screen.getByTestId("waveform-time");
    const controls = screen.getByTestId("waveform-controls");

    expect(root).toHaveAttribute("data-slot", "waveform");
    expect(root).toHaveAttribute("data-variant", "mirrored");
    expect(root).toHaveAttribute("data-status", "ready");
    expect(root).toHaveAttribute("data-playing", "true");
    expect(root.style.width).toBe("420px");
    expect(root).toHaveClass("waveform", "waveform--mirrored", "waveform--lg", "waveform--success");

    expect(header).toHaveAttribute("data-slot", "waveform-header");
    expect(header).toHaveClass("waveform__header");
    expect(track).toHaveAttribute("data-slot", "waveform-track");
    expect(track).toHaveClass("waveform__track");
    expect(time).toHaveAttribute("data-slot", "waveform-time");
    expect(time).toHaveClass("waveform__time");
    expect(controls).toHaveAttribute("data-slot", "waveform-controls");
    expect(controls).toHaveClass("waveform__controls");
  });

  it("dims canvas when paused and restores brightness when playing or dimWhenPaused is false", () => {
    const {container, rerender} = render(
      <Waveform isPlaying duration={120} samples={SAMPLE_PEAKS} />,
    );
    const canvas = container.querySelector("canvas")!;

    expect(canvas.style.filter).toBe("brightness(1)");

    rerender(<Waveform duration={120} isPlaying={false} samples={SAMPLE_PEAKS} />);
    expect(canvas.style.filter).toBe("brightness(0.82)");

    rerender(
      <Waveform dimWhenPaused={false} duration={120} isPlaying={false} samples={SAMPLE_PEAKS} />,
    );
    expect(canvas.style.filter).toBe("brightness(1)");
  });

  it("updates canvas backing size when devicePixelRatio changes", () => {
    vi.stubGlobal("devicePixelRatio", 1);

    const {container} = render(
      <Waveform duration={120} revealAnimation={false} samples={SAMPLE_PEAKS} />,
    );
    const canvas = container.querySelector("canvas")!;

    expect(canvas.width).toBe(300);
    expect(canvas.height).toBe(64);

    vi.stubGlobal("devicePixelRatio", 1.5);
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });

    expect(canvas.width).toBe(450);
    expect(canvas.height).toBe(96);
  });

  it("draws mirrored, bars, and preview waveform variants with custom bar geometry", () => {
    const variants = ["mirrored", "bars", "preview"] as const;

    variants.forEach((variant) => {
      canvasMock.clearRect.mockClear();
      canvasMock.fill.mockClear();
      canvasMock.roundRect.mockClear();

      const {unmount} = render(
        <Waveform
          isPlaying
          barGap={4}
          barRadius={2}
          barWidth={6}
          duration={120}
          progress={40}
          revealAnimation={false}
          samples={SAMPLE_PEAKS}
          variant={variant}
        />,
      );

      expect(canvasMock.clearRect).toHaveBeenCalled();
      expect(canvasMock.fill).toHaveBeenCalled();
      expect(canvasMock.roundRect).toHaveBeenCalled();
      const firstRectCall = canvasMock.roundRect.mock.calls[0];

      expect(firstRectCall?.[2]).toBe(6);

      unmount();
    });
  });

  it("highlights bars to the left of hover cursor brighter than unplayed bars to the right", () => {
    vi.stubGlobal("devicePixelRatio", 1);

    render(
      <Waveform
        duration={120}
        progress={20}
        revealAnimation={false}
        samples={SAMPLE_PEAKS}
        onSeek={vi.fn()}
      />,
    );

    const slider = screen.getByRole("slider", {name: "Audio playback position"});

    vi.spyOn(slider, "getBoundingClientRect").mockReturnValue({
      bottom: 64,
      height: 64,
      left: 0,
      right: 300,
      toJSON: () => ({}),
      top: 0,
      width: 300,
      x: 0,
      y: 0,
    } as DOMRect);

    canvasMock.fillColors.length = 0;

    fireEvent.pointerEnter(slider);
    fireEvent.pointerMove(slider, {clientX: 180, clientY: 16});

    // Fallback hoverLeft (#ffffff) should be painted for bars between 20% and 60%
    expect(canvasMock.fillColors).toContain("#ffffff");
  });

  it("keeps waveform bars drawn across progress updates during reveal animation", () => {
    vi.useFakeTimers();

    const {rerender} = render(
      <Waveform isPlaying duration={120} progress={10} samples={SAMPLE_PEAKS} />,
    );

    act(() => {
      vi.advanceTimersByTime(600);
    });

    canvasMock.fill.mockClear();

    rerender(<Waveform isPlaying duration={120} progress={35} samples={SAMPLE_PEAKS} />);

    expect(canvasMock.fill).toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("renders full-width loading variants, empty state, and error state with proper ARIA roles", () => {
    const {container, rerender} = render(
      <Waveform isLoading loadingLabel="Decoding peaks..." loadingVariant="baseline" />,
    );

    const progressbar = screen.getByRole("progressbar", {name: "Decoding peaks..."});

    expect(progressbar).toHaveAttribute("aria-busy", "true");
    expect(progressbar).toHaveAttribute("data-variant", "baseline");
    expect(progressbar).toHaveClass("waveform__loading", "waveform__loading--baseline");
    expect(container.querySelector(".waveform__loading-scan")).toBeInTheDocument();
    expect(container.querySelectorAll(".waveform__loading-eq-bar").length).toBe(3);

    rerender(<Waveform isLoading loadingVariant="bars" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("data-variant", "bars");
    expect(container.querySelectorAll(".waveform__loading-column").length).toBe(96);

    rerender(<Waveform isLoading loadingVariant="shimmer" />);
    expect(screen.getByRole("progressbar")).toHaveClass("waveform__loading--shimmer");
    expect(container.querySelectorAll(".waveform__loading-column").length).toBe(96);

    rerender(
      <Waveform status="loading">
        <Waveform.Track>
          <Waveform.Loading label="Custom loader" variant="bars" />
          <Waveform.Error label="Custom error" />
        </Waveform.Track>
      </Waveform>,
    );
    expect(screen.getByRole("progressbar", {name: "Custom loader"})).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    rerender(<Waveform emptyLabel="No track loaded" status="empty" />);
    expect(
      screen.getByText("No track loaded").closest("[data-slot='waveform-empty']"),
    ).toBeTruthy();

    rerender(<Waveform errorLabel="Waveform failed to load" status="error" />);
    const alert = screen.getByRole("alert");

    expect(alert).toHaveTextContent("Waveform failed to load");
    expect(alert).toHaveAttribute("data-slot", "waveform-error");
  });

  it("supports pointer scrubbing and keyboard seeking and blocks when disabled", () => {
    const handleSeek = vi.fn();
    const handleSeekTime = vi.fn();

    const {rerender} = render(
      <Waveform
        duration={100}
        progress={20}
        revealAnimation={false}
        samples={SAMPLE_PEAKS}
        onSeek={handleSeek}
        onSeekTime={handleSeekTime}
      />,
    );

    const slider = screen.getByRole("slider", {name: "Audio playback position"});

    vi.spyOn(slider, "getBoundingClientRect").mockReturnValue({
      bottom: 64,
      height: 64,
      left: 0,
      right: 200,
      toJSON: () => ({}),
      top: 0,
      width: 200,
      x: 0,
      y: 0,
    } as DOMRect);

    fireEvent.pointerDown(slider, {button: 0, clientX: 50, pointerId: 1});
    fireEvent.focus(slider);
    expect(slider).toHaveAttribute("data-focused", "true");
    expect(slider).not.toHaveAttribute("data-focus-visible");

    fireEvent.pointerMove(slider, {clientX: 100, pointerId: 1});
    fireEvent.pointerUp(slider, {clientX: 150, pointerId: 1});

    expect(handleSeek).toHaveBeenLastCalledWith(75);
    expect(handleSeekTime).toHaveBeenLastCalledWith(75);

    fireEvent.keyDown(slider, {key: "ArrowRight", shiftKey: true});
    expect(slider).toHaveAttribute("data-focus-visible", "true");
    expect(handleSeek).toHaveBeenLastCalledWith(30);

    fireEvent.keyDown(slider, {key: "ArrowLeft"});
    expect(handleSeek).toHaveBeenLastCalledWith(15);

    fireEvent.keyDown(slider, {key: "End"});
    expect(handleSeek).toHaveBeenLastCalledWith(100);

    fireEvent.keyDown(slider, {key: "Home"});
    expect(handleSeek).toHaveBeenLastCalledWith(0);

    handleSeek.mockClear();
    rerender(
      <Waveform
        isDisabled
        duration={100}
        progress={20}
        revealAnimation={false}
        samples={SAMPLE_PEAKS}
        onSeek={handleSeek}
      />,
    );

    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
  });

  it("supports Waveform.Region with outside curtains in both window and range modes", () => {
    const onRegionChange = vi.fn();

    const {container, rerender} = render(
      <Waveform duration={120} samples={SAMPLE_PEAKS} variant="preview">
        <Waveform.Track>
          <Waveform.Region end={70} mode="window" start={40} onChange={onRegionChange} />
        </Waveform.Track>
      </Waveform>,
    );

    expect(container.querySelectorAll(".waveform__region-curtain").length).toBe(2);

    const windowSlider = screen.getByRole("slider", {name: "Preview clip position"});

    fireEvent.keyDown(windowSlider, {key: "ArrowRight", shiftKey: true});
    expect(onRegionChange).toHaveBeenLastCalledWith(45, 75);

    fireEvent.keyDown(windowSlider, {key: "End"});
    expect(onRegionChange).toHaveBeenLastCalledWith(90, 120);

    onRegionChange.mockClear();
    rerender(
      <Waveform duration={120} samples={SAMPLE_PEAKS}>
        <Waveform.Track>
          <Waveform.Region
            end={80}
            minDuration={5}
            mode="range"
            start={20}
            onChange={onRegionChange}
          />
        </Waveform.Track>
      </Waveform>,
    );

    expect(container.querySelectorAll(".waveform__region-curtain").length).toBe(2);

    const startHandle = screen.getByRole("slider", {name: "Region start"});
    const endHandle = screen.getByRole("slider", {name: "Region end"});

    fireEvent.keyDown(startHandle, {key: "End"});
    expect(onRegionChange).toHaveBeenLastCalledWith(75, 80);

    fireEvent.keyDown(endHandle, {key: "Home"});
    expect(onRegionChange).toHaveBeenLastCalledWith(20, 25);
  });

  it("syncs comment marker tooltip visibility and avatar enlargement with playback window", () => {
    const onMarkerClick = vi.fn();
    const onTrackSeek = vi.fn();

    const {rerender} = render(
      <Waveform currentTime={10} duration={120} samples={SAMPLE_PEAKS} onSeek={onTrackSeek}>
        <Waveform.Track>
          <Waveform.Phases
            phases={[
              {id: "1", start: 0, type: "intro"},
              {id: "2", start: 40, type: "drop"},
            ]}
          />
          <Waveform.Markers>
            <Waveform.Marker
              activeWindow={4}
              author="Aria"
              label="Drop hits!"
              time={42}
              onClick={onMarkerClick}
            />
          </Waveform.Markers>
        </Waveform.Track>
      </Waveform>,
    );

    expect(screen.getByText("Intro")).toBeInTheDocument();
    expect(screen.getByText("Drop")).toBeInTheDocument();

    const markerButton = screen.getByRole("button", {name: "Aria at 0:42: Drop hits!"});

    expect(markerButton).not.toHaveAttribute("data-revealed");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    rerender(
      <Waveform currentTime={43} duration={120} samples={SAMPLE_PEAKS} onSeek={onTrackSeek}>
        <Waveform.Track>
          <Waveform.Markers>
            <Waveform.Marker
              activeWindow={4}
              author="Aria"
              label="Drop hits!"
              time={42}
              onClick={onMarkerClick}
            />
          </Waveform.Markers>
        </Waveform.Track>
      </Waveform>,
    );

    expect(screen.getByRole("button", {name: "Aria at 0:42: Drop hits!"})).toHaveAttribute(
      "data-revealed",
      "true",
    );
    expect(screen.getByRole("tooltip")).toHaveTextContent("Drop hits!");

    rerender(
      <Waveform currentTime={48} duration={120} samples={SAMPLE_PEAKS} onSeek={onTrackSeek}>
        <Waveform.Track>
          <Waveform.Markers>
            <Waveform.Marker
              activeWindow={4}
              author="Aria"
              label="Drop hits!"
              time={42}
              onClick={onMarkerClick}
            />
          </Waveform.Markers>
        </Waveform.Track>
      </Waveform>,
    );

    expect(screen.getByRole("button", {name: "Aria at 0:42: Drop hits!"})).not.toHaveAttribute(
      "data-revealed",
    );
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", {name: "Aria at 0:42: Drop hits!"}));
    expect(onMarkerClick).toHaveBeenCalledTimes(1);
    expect(onTrackSeek).not.toHaveBeenCalled();
  });

  it("shows add-comment plus pin near baseline and drops user avatar on click without seeking", () => {
    const onSeek = vi.fn();
    const onCommentTimestampChange = vi.fn();

    render(
      <Waveform
        allowCommentPin
        commentAuthor="Minh"
        duration={100}
        revealAnimation={false}
        samples={SAMPLE_PEAKS}
        onCommentTimestampChange={onCommentTimestampChange}
        onSeek={onSeek}
      />,
    );

    const track = screen.getByRole("slider", {name: "Audio playback position"});

    vi.spyOn(track, "getBoundingClientRect").mockReturnValue({
      bottom: 64,
      height: 64,
      left: 0,
      right: 200,
      toJSON: () => ({}),
      top: 0,
      width: 200,
      x: 0,
      y: 0,
    } as DOMRect);

    fireEvent.pointerEnter(track);
    fireEvent.pointerMove(track, {clientX: 100, clientY: 12});
    expect(
      document.querySelector('[data-slot="waveform-comment-add-pin"]'),
    ).not.toBeInTheDocument();

    fireEvent.pointerMove(track, {clientX: 100, clientY: 46});
    const addPin = document.querySelector('[data-slot="waveform-comment-add-pin"]');

    expect(addPin).toBeInTheDocument();
    expect(addPin).toHaveStyle({left: "50%"});

    fireEvent.pointerDown(track, {button: 0, clientX: 100, clientY: 46, pointerId: 1});
    fireEvent.pointerUp(track, {clientX: 100, clientY: 46, pointerId: 1});

    expect(onCommentTimestampChange).toHaveBeenLastCalledWith(50);
    expect(onSeek).not.toHaveBeenCalled();

    const userPin = screen.getByRole("slider", {name: "Minh comment pin at 0:50"});

    expect(userPin).toBeInTheDocument();
    expect(userPin).toHaveTextContent("M");
    expect(userPin).toHaveTextContent("0:50");
  });

  it("formats Waveform.Time in stacked and inline modes", () => {
    const {rerender} = render(
      <Waveform duration={185} progress={50} samples={SAMPLE_PEAKS}>
        <Waveform.Track />
        <Waveform.Time data-testid="time" />
      </Waveform>,
    );

    const time = screen.getByTestId("time");

    expect(time).toHaveAttribute("data-orientation", "stacked");
    expect(time).toHaveTextContent("1:32");
    expect(time).toHaveTextContent("3:05");

    rerender(
      <Waveform currentTime={30} duration={185} samples={SAMPLE_PEAKS}>
        <Waveform.Track />
        <Waveform.Time showRemaining data-testid="time" orientation="inline" />
      </Waveform>,
    );

    expect(screen.getByTestId("time")).toHaveAttribute("data-orientation", "inline");
    expect(screen.getByTestId("time")).toHaveTextContent("-2:35");
    expect(screen.getByTestId("time")).toHaveTextContent("3:05");
  });
});
