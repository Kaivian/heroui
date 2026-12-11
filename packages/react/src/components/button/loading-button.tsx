"use client";

import type {ButtonRootProps} from "./button";
import type {ReactNode} from "react";

import {useEffect, useLayoutEffect, useRef, useState} from "react";

import {Spinner} from "../spinner";

import {ButtonRoot} from "./button";

export interface LoadingButtonProps extends Omit<ButtonRootProps, "children"> {
  state: "idle" | "loading" | "done";
  icon: ReactNode;
  labels?: Partial<Record<LoadingButtonProps["state"], string>>;
  indicator?: "stroke" | "spinner";
  result?: "success" | "failure";
  onDoneAnimationComplete?: () => void;
}

const lap = "a8 8 0 1 0 0 16a8 8 0 1 0 0 -16";
const checkLegs = "l4.3 4.3q.7.7 1.4 0l9.3-9.3";
const strokes = {
  success: {start: "M4.5 11.5", connector: "C8.5 4 2.5 9.5 4.5 11.5", mark: checkLegs},
  failure: {start: "M6 6", connector: "C9 4 7 5 6 6", mark: "l12 12"},
};

type StrokePhase = "circle" | "result" | "settled";

function Stroke({
  done,
  onPhase,
  result,
}: {
  done: boolean;
  onPhase: (value: StrokePhase) => void;
  result: NonNullable<LoadingButtonProps["result"]>;
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const crossRef = useRef<SVGPathElement>(null);
  const clock = useRef({elapsed: 0, lastFrame: null as number | null});
  const stroke = strokes[result];
  const connector = `M12 4${lap}${lap}${stroke.connector}`;
  const track = connector + stroke.mark;

  useLayoutEffect(() => {
    const path = pathRef.current;
    const cross = crossRef.current;

    if (!path) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      (done && clock.current.lastFrame === null)
    ) {
      path.style.removeProperty("stroke-dasharray");
      path.style.removeProperty("stroke-dashoffset");
      cross?.style.removeProperty("stroke-dasharray");
      cross?.style.removeProperty("visibility");
      onPhase("settled");

      return;
    }

    const now = performance.now();

    if (!done) clock.current = {elapsed: 0, lastFrame: now};

    // Use the renderer's arc lengths for both the loop and the handoff.
    path.setAttribute("d", `M12 4${lap}`);
    const circle = path.getTotalLength();

    path.setAttribute("d", connector);
    const markStart = path.getTotalLength();
    const lapMs = 1000;
    const speed = circle / lapMs;
    // An early result finishes lap one. A later result finishes the current lap.
    const finishAt = done
      ? Math.max(1, Math.ceil(clock.current.elapsed / lapMs)) * circle
      : Infinity;

    path.setAttribute("d", track);
    const primaryLength = path.getTotalLength();
    const crossLength = cross?.getTotalLength() ?? 0;
    const length = primaryLength + crossLength;
    const seam = 2 * circle;
    let drawingResult = false;
    let firstDiagonalComplete = false;
    let frame = 0;

    const draw = (time: number) => {
      // Resume from the last painted position even if a frame or render was delayed.
      const elapsedFrame = time - (clock.current.lastFrame ?? time);

      clock.current.elapsed += Math.min(32, Math.max(0, elapsedFrame));
      clock.current.lastFrame = Math.max(time, clock.current.lastFrame ?? time);
      const distance = clock.current.elapsed * speed;
      const afterSeam = distance - finishAt;
      // Brake over the last three units, reaching zero velocity at the final tip.
      const brakeDistance = 3;
      const brakeStart = length - brakeDistance;
      const travel = seam + afterSeam;
      const braking = Math.min(1, Math.max(0, (travel - brakeStart) / (2 * brakeDistance)));
      const head =
        afterSeam < 0
          ? circle + (distance % circle)
          : travel < brakeStart
            ? travel
            : length - brakeDistance * (1 - braking) ** 2;
      const progress = Math.max(0, (head - seam) / (length - seam));
      const tailStart = seam - 0.45 * circle;
      // Match the incoming tail speed and ease it to rest at the start of the result.
      const tail =
        afterSeam < 0
          ? head - Math.min(distance, 0.45 * circle)
          : tailStart +
            (markStart - tailStart) * progress ** 2 * (3 - 2 * progress) +
            (length - seam) * progress * (1 - progress) ** 2;

      if (!firstDiagonalComplete) {
        if (cross && head >= primaryLength) {
          // The curved track's dash metrics can trim the first diagonal's cap.
          path.setAttribute("d", stroke.start + stroke.mark);
          path.style.removeProperty("stroke-dasharray");
          path.style.removeProperty("stroke-dashoffset");
          firstDiagonalComplete = true;
        } else {
          path.style.strokeDasharray = `${head - tail} ${length + 1}`;
          path.style.strokeDashoffset = String(-tail);
        }
      }
      if (cross) {
        const drawn = Math.max(0, head - primaryLength);

        cross.style.visibility = drawn > 0 ? "visible" : "hidden";
        cross.style.strokeDasharray = `${drawn} ${crossLength + 1}`;
      }
      if (!drawingResult && head >= markStart) {
        drawingResult = true;
        onPhase("result");
      }
      if (head === length) {
        cross?.style.removeProperty("stroke-dasharray");
        cross?.style.removeProperty("visibility");
        onPhase("settled");
      } else {
        frame = requestAnimationFrame(draw);
      }
    };

    onPhase("circle");
    draw(clock.current.lastFrame ?? now);

    return () => cancelAnimationFrame(frame);
  }, [connector, done, onPhase, stroke, track]);

  return (
    <svg aria-hidden="true" fill="none" height="16" viewBox="2 2 20 20" width="16">
      <path
        ref={pathRef}
        d={done ? stroke.start + stroke.mark : track}
        stroke="currentColor"
        strokeDasharray={done ? undefined : "22 200"}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      {!!done && result === "failure" && (
        <path
          ref={crossRef}
          d="M18 6 6 18"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2"
        />
      )}
    </svg>
  );
}

export function LoadingButton({
  icon,
  indicator = "stroke",
  isPending,
  labels,
  onDoneAnimationComplete,
  result = "success",
  state,
  ...props
}: LoadingButtonProps) {
  const content = useRef<HTMLSpanElement>(null);
  const idleWidth = useRef<number>(undefined);
  const [width, setWidth] = useState<number>();
  const [phase, setPhase] = useState<StrokePhase>("settled");
  const iconBox = useRef<HTMLSpanElement>(null);
  const previousIconOffset = useRef<number>(undefined);
  const labelBox = useRef<HTMLSpanElement>(null);
  const lastLabel = useRef<{text: string; offset: number} | null>(null);
  const [exitingLabel, setExitingLabel] = useState<typeof lastLabel.current>(null);
  const finishing = state === "done" && indicator === "stroke" && phase !== "settled";
  const visibleState = finishing ? "loading" : state;

  useEffect(() => {
    if (visibleState === "done") onDoneAnimationComplete?.();
  }, [visibleState, onDoneAnimationComplete]);
  const label = labels?.[visibleState]?.trim();
  const loadingIconOnly = visibleState === "loading" && !label;
  const keepIdleWidth = loadingIconOnly && Boolean(labels?.done?.trim());

  useLayoutEffect(() => {
    const element = content.current;

    if (!element) return;

    const measure = () => {
      // Use the fractional layout width before rounding up, including padding.
      const measured = Math.ceil(parseFloat(getComputedStyle(element).width));

      if (!Number.isFinite(measured)) return;
      if (visibleState === "idle" && measured > 0) idleWidth.current = measured;
      setWidth(keepIdleWidth ? (idleWidth.current ?? measured) : measured);
    };

    measure();
    const observer = new ResizeObserver(measure);

    observer.observe(element);

    return () => observer.disconnect();
  }, [keepIdleWidth, visibleState]);

  useLayoutEffect(() => {
    const box = iconBox.current;
    const inner = content.current;

    if (!box || !inner) return;

    // Preserve the icon position as the centered group switches to a new label.
    const offset = box.offsetLeft + box.offsetWidth / 2 - inner.offsetWidth / 2;
    const previous = previousIconOffset.current;

    previousIconOffset.current = offset;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (label && labelBox.current) {
      lastLabel.current = {
        offset: labelBox.current.offsetLeft - inner.offsetWidth / 2,
        text: label,
      };
      setExitingLabel(null);
    } else {
      setExitingLabel(reducedMotion ? null : lastLabel.current);
      lastLabel.current = null;
    }
    if (loadingIconOnly || previous === undefined || previous === offset || reducedMotion) return;

    const motion = box.animate(
      [{transform: `translateX(${previous - offset}px)`}, {transform: "translateX(0)"}],
      {duration: 260, easing: "cubic-bezier(.32,0,.2,1)"},
    );

    return () => motion.cancel();
  }, [label, loadingIconOnly]);

  return (
    <ButtonRoot
      {...props}
      data-drawing-check={(finishing && phase === "result" && result === "success") || undefined}
      data-drawing-cross={(finishing && phase === "result" && result === "failure") || undefined}
      isPending={isPending ?? (state === "loading" || finishing)}
    >
      <span className="button__loading-content" data-slot="loading-content" style={{width}}>
        <span ref={content} className="button__loading-inner" data-icon-only={!label || undefined}>
          <span
            ref={iconBox}
            className="button__loading-icon"
            data-fade-in={loadingIconOnly || undefined}
          >
            {state === "idle" ? (
              icon
            ) : indicator === "spinner" && state === "loading" ? (
              <Spinner color="current" size="sm" />
            ) : (
              <Stroke done={state === "done"} result={result} onPhase={setPhase} />
            )}
          </span>
          {!!label && (
            <span key={label} ref={labelBox} className="button__loading-label">
              {label}
            </span>
          )}
          {!label && !!exitingLabel && (
            <span
              aria-hidden="true"
              className="button__loading-label button__loading-label--exit"
              style={{left: `calc(50% + ${exitingLabel.offset}px)`}}
              onAnimationEnd={() => setExitingLabel(null)}
            >
              {exitingLabel.text}
            </span>
          )}
        </span>
      </span>
    </ButtonRoot>
  );
}

LoadingButton.displayName = "HeroUI.Button.Loading";
