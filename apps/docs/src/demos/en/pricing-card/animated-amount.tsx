"use client";

import {animate, motion, useMotionValue, useReducedMotion, useTransform} from "motion/react";
import {useEffect} from "react";

export function AnimatedAmount({value}: {value: number}) {
  const amount = useMotionValue(value);
  const label = useTransform(amount, (current) => `$${Math.round(current)}`);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const animation = animate(amount, value, {
      duration: reducedMotion ? 0 : 0.35,
      ease: "easeOut",
    });

    return () => animation.stop();
  }, [amount, reducedMotion, value]);

  return (
    <span className="tabular-nums">
      <motion.span aria-hidden="true">{label}</motion.span>
      <span className="sr-only">${value}</span>
    </span>
  );
}
