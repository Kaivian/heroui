import type {ReactNode, SVGProps} from "react";

import {cn} from "tailwind-variants";

export interface TunepaneIconProps extends SVGProps<SVGSVGElement> {
  /** Icon width and height in pixels or CSS length. Defaults to `28`. */
  size?: number | string;
}

const TUNEPANE_CREDIT_PATH =
  "M14.42.055c-2.548.543-4.906 1.68-7.085 3.416C4.218 5.954 1.828 9.5.838 13.107c-.366 1.336-.371 1.391-.371 3.73.001 1.907.009 2.124.095 2.53.371 1.763 1.233 3.345 2.479 4.55.561.543 2.463 2.217 2.839 2.498a8.603 8.603 0 0 0 3.08 1.449l.537.136h2.042c1.893 0 2.076-.007 2.497-.097 4.253-.91 8.338-3.831 11.038-7.893 1.318-1.983 2.229-4.126 2.643-6.222.097-.495.101-.604.085-2.777l-.017-2.261-.145-.513c-.493-1.743-1.208-2.993-2.354-4.114-.604-.591-2.262-2.061-2.769-2.454-.931-.723-2.009-1.24-3.244-1.555-.438-.112-.466-.113-2.543-.109-1.155.003-2.194.025-2.31.05M13.046 3.707L14.824 5.601L16.059 5.134C17.134 4.726 17.763 5.261 17.866 6.406C17.97 7.552 17.71 8.423 17.535 8.489L23.809 15.174l-.128.288c-.15.339-.653 1.272-.92 1.708-2.337 3.819-6.067 6.776-9.98 7.913-1.173.341-2.19.49-3.339.49-1.586 0-2.914-.307-4.169-.965-.781-.41-1.599-1.04-2.11-1.625-.93-1.065-1.6-2.433-1.896-3.873-.302-1.466-.288-3.137.038-4.764.924-4.608 4.193-9.096 8.519-11.697.418-.252 1.441-.782 1.482-.769.02.006.803.828 1.74 1.827M25.766 5.855c.704 1.039 1.212 2.461 1.401 3.922.087.674.073 2.251-.026 2.94-.501 3.485-2.193 6.815-4.881 9.607-.58.603-1.678 1.578-1.755 1.559-.068-.016-1.466-1.251-1.462-1.291.002-.016.203-.197.446-.402.61-.514 1.867-1.807 2.373-2.44 2.096-2.625 3.391-5.38 3.874-8.242.363-2.144.2-4.29-.459-6.052l-.165-.439.185.21c.102.115.313.398.469.628M7.861 9.113L15.995 6.033C16.556 5.821 16.915 6.046 16.978 6.743C17.041 7.44 16.745 7.912 16.184 8.125L13.566 9.116C13.22 9.247 13.11 9.423 13.144 9.791L13.931 18.506C13.994 19.203 13.656 19.743 13.048 19.973C12.441 20.203 12.031 19.947 11.968 19.25L11.18 10.534C11.147 10.166 11.014 10.083 10.668 10.213L8.05 11.205C7.489 11.417 7.13 11.192 7.067 10.495C7.004 9.798 7.3 9.325 7.861 9.113ZM17.746 24.683c.84.747.83.618.076 1.023-.246.132-.471.241-.5.241-.047 0-1.416-1.191-1.443-1.256-.007-.015.119-.096.28-.179.16-.083.407-.223.548-.311.141-.088.268-.162.282-.164.015-.002.355.289.757.646";

const TUNEPANE_BADGE_OUTER_PATH =
  "M9.50386 0.55107C8.64601 -0.183691 7.35399 -0.18369 6.49615 0.551072L6.4558 0.585631C5.98395 0.989776 5.35867 1.18572 4.73063 1.12625L4.67693 1.12116C3.53512 1.01303 2.48985 1.74548 2.24364 2.82622L2.23206 2.87705C2.09663 3.4715 1.71019 3.98449 1.16585 4.29241L1.1193 4.31874C0.129663 4.87854 -0.269594 6.06366 0.189869 7.07757L0.211479 7.12526C0.464201 7.68295 0.464201 8.31705 0.211479 8.87474L0.189869 8.92243C-0.269594 9.93634 0.129663 11.1215 1.1193 11.6813L1.16585 11.7076C1.71019 12.0155 2.09663 12.5285 2.23206 13.123L2.24364 13.1738C2.48985 14.2545 3.53512 14.987 4.67693 14.8788L4.73063 14.8738C5.35867 14.8143 5.98395 15.0102 6.4558 15.4144L6.49615 15.4489C7.35399 16.1837 8.64601 16.1837 9.50386 15.4489L9.54421 15.4144C10.0161 15.0102 10.6413 14.8143 11.2694 14.8738L11.3231 14.8788C12.4649 14.987 13.5101 14.2545 13.7564 13.1738L13.7679 13.1229C13.9034 12.5285 14.2898 12.0155 14.8342 11.7076L14.8807 11.6813C15.8703 11.1215 16.2696 9.93634 15.8101 8.92243L15.7885 8.87474C15.5358 8.31705 15.5358 7.68295 15.7885 7.12526L15.8101 7.07757C16.2696 6.06366 15.8703 4.87854 14.8807 4.31874L14.8342 4.29241C14.2898 3.98449 13.9034 3.4715 13.7679 2.87705L13.7564 2.82622C13.5101 1.74548 12.4649 1.01303 11.3231 1.12116L11.2694 1.12625C10.6413 1.18572 10.016 0.989776 9.5442 0.585631L9.50386 0.55107Z";

const TUNEPANE_PRO_STAR_PATH =
  "M12.4016 6.50673C12.5101 6.59463 12.5905 6.7145 12.6322 6.85062C12.6755 6.98851 12.6781 7.13671 12.6395 7.27611C12.6009 7.41551 12.5229 7.53972 12.4156 7.63272L10.5327 9.25741L11.1284 11.7679C11.1558 11.8731 11.1595 11.9835 11.1394 12.0905C11.1192 12.1974 11.0757 12.2982 11.0121 12.385C10.9486 12.4718 10.8667 12.5423 10.7727 12.5911C10.6788 12.64 10.5753 12.6658 10.4702 12.6667C10.3415 12.6661 10.2157 12.6271 10.1078 12.5543L8.00417 11.1759H7.99584L6.04215 12.4593C5.91594 12.5419 5.76885 12.5835 5.61969 12.5789C5.47053 12.5743 5.32609 12.5236 5.20486 12.4333C5.07996 12.3388 4.98536 12.2075 4.93336 12.0564C4.88136 11.9054 4.87436 11.7416 4.91326 11.5864L5.47562 9.29198L3.58443 7.63272C3.47713 7.53972 3.39915 7.41551 3.36054 7.27611C3.32193 7.13671 3.32447 6.98851 3.36781 6.85062C3.41002 6.71481 3.49055 6.59526 3.59898 6.50744C3.7074 6.41962 3.83874 6.36757 3.976 6.35802L6.43372 6.19383L7.36682 3.78272C7.41687 3.65067 7.50397 3.53724 7.61686 3.45712C7.72974 3.377 7.86322 3.33388 8 3.33333C8.13678 3.33388 8.27026 3.377 8.38315 3.45712C8.49603 3.53724 8.58314 3.65067 8.63318 3.78272L9.54962 6.18086L12.024 6.35802C12.1614 6.36699 12.293 6.41882 12.4016 6.50673Z";

const TUNEPANE_DJ_PRO_HEADPHONES_PATH =
  "M8 3.6C5.45 3.6 3.5 5.55 3.5 8.1V10.6C3.5 11.45 4.15 12.1 5 12.1H5.6C6.05 12.1 6.4 11.75 6.4 11.3V8.7C6.4 8.35 6.05 8.1 5.6 8.1H4.75C4.75 6.25 6.15 4.85 8 4.85C9.85 4.85 11.25 6.25 11.25 8.1H10.4C9.95 8.1 9.6 8.35 9.6 8.7V11.3C9.6 11.75 9.95 12.1 10.4 12.1H11C11.85 12.1 12.5 11.45 12.5 10.6V8.1C12.5 5.55 10.55 3.6 8 3.6Z";

const TUNEPANE_PRODUCER_WAVE_PATH =
  "M5 6.2A0.8 0.8 0 0 1 5.8 7V9A0.8 0.8 0 0 1 4.2 9V7A0.8 0.8 0 0 1 5 6.2ZM8 4A0.8 0.8 0 0 1 8.8 4.8V11.2A0.8 0.8 0 0 1 7.2 11.2V4.8A0.8 0.8 0 0 1 8 4ZM11 5.4A0.8 0.8 0 0 1 11.8 6.2V9.8A0.8 0.8 0 0 1 10.2 9.8V6.2A0.8 0.8 0 0 1 11 5.4Z";

const TUNEPANE_PRO_PATH = `${TUNEPANE_BADGE_OUTER_PATH}${TUNEPANE_PRO_STAR_PATH}`;
const TUNEPANE_DJ_PRO_PATH = `${TUNEPANE_BADGE_OUTER_PATH}${TUNEPANE_DJ_PRO_HEADPHONES_PATH}`;
const TUNEPANE_PRODUCER_PATH = `${TUNEPANE_BADGE_OUTER_PATH}${TUNEPANE_PRODUCER_WAVE_PATH}`;

export const TunepaneCredit = ({
  className,
  fill = "currentColor",
  height,
  size = 28,
  width,
  ...props
}: TunepaneIconProps) => {
  const hasLabel = Boolean(props["aria-label"] || props["aria-labelledby"]);

  return (
    <svg
      aria-hidden={hasLabel ? undefined : true}
      className={cn("shrink-0", className)}
      fill={fill}
      height={height ?? size}
      role={hasLabel ? "img" : "presentation"}
      viewBox="0 0 28 28"
      width={width ?? size}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d={TUNEPANE_CREDIT_PATH} fillRule="evenodd" />
    </svg>
  );
};

TunepaneCredit.displayName = "HeroUI.TunepaneCredit";

function renderSvg16(
  children: ReactNode,
  defaultFill: string,
  {className, fill = defaultFill, height, size = 16, width, ...props}: TunepaneIconProps,
) {
  const hasLabel = Boolean(props["aria-label"] || props["aria-labelledby"]);

  return (
    <svg
      aria-hidden={hasLabel ? undefined : true}
      className={cn("shrink-0", className)}
      fill={fill}
      height={height ?? size}
      role={hasLabel ? "img" : "presentation"}
      viewBox="0 0 16 16"
      width={width ?? size}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {children}
    </svg>
  );
}

export const TunepanePro = (props: TunepaneIconProps) =>
  renderSvg16(
    <path clipRule="evenodd" d={TUNEPANE_PRO_PATH} fillRule="evenodd" />,
    "#CFB25D",
    props,
  );

TunepanePro.displayName = "HeroUI.TunepanePro";

export const TunepaneDjPro = (props: TunepaneIconProps) =>
  renderSvg16(
    <path clipRule="evenodd" d={TUNEPANE_DJ_PRO_PATH} fillRule="evenodd" />,
    "#4BC8E8",
    props,
  );

TunepaneDjPro.displayName = "HeroUI.TunepaneDjPro";

export const TunepaneProducer = (props: TunepaneIconProps) =>
  renderSvg16(
    <path clipRule="evenodd" d={TUNEPANE_PRODUCER_PATH} fillRule="evenodd" />,
    "#A78BFA",
    props,
  );

TunepaneProducer.displayName = "HeroUI.TunepaneProducer";

export const TProfile = (props: TunepaneIconProps) =>
  renderSvg16(
    <>
      <circle cx="8" cy="5" r="3" />
      <path d="M2.5 14c0-2.6 2.4-4.25 5.5-4.25s5.5 1.65 5.5 4.25v.5h-11V14Z" />
    </>,
    "currentColor",
    props,
  );

TProfile.displayName = "HeroUI.TProfile";

export const TArtistStudio = (props: TunepaneIconProps) =>
  renderSvg16(
    <>
      <rect height="5.5" rx="0.75" width="2.2" x="2.5" y="6.5" />
      <rect height="9.5" rx="0.75" width="2.2" x="6.9" y="2.5" />
      <rect height="7" rx="0.75" width="2.2" x="11.3" y="5" />
      <rect height="1.5" rx="0.75" width="12" x="2" y="13" />
    </>,
    "currentColor",
    props,
  );

TArtistStudio.displayName = "HeroUI.TArtistStudio";

export const TLikes = (props: TunepaneIconProps) =>
  renderSvg16(
    <path d="M8 14.1L7.1 13.28C3.88 10.36 1.75 8.43 1.75 6.06C1.75 4.13 3.27 2.61 5.2 2.61C6.29 2.61 7.34 3.12 8 3.92C8.66 3.12 9.71 2.61 10.8 2.61C12.73 2.61 14.25 4.13 14.25 6.06C14.25 8.43 12.12 10.36 8.9 13.29L8 14.1Z" />,
    "currentColor",
    props,
  );

TLikes.displayName = "HeroUI.TLikes";

export const TWhoToFollow = (props: TunepaneIconProps) =>
  renderSvg16(
    <>
      <circle cx="6.2" cy="5" r="2.6" />
      <path d="M1.5 13.5c0-2.4 2.1-4 4.7-4s4.7 1.6 4.7 4v.5H1.5v-.5Z" />
      <path d="M12.75 4.25v2h2v1.5h-2v2h-1.5v-2h-2v-1.5h2v-2h1.5Z" />
    </>,
    "currentColor",
    props,
  );

TWhoToFollow.displayName = "HeroUI.TWhoToFollow";

export const TBenefits = (props: TunepaneIconProps) =>
  renderSvg16(
    <path d="M8 5.25H4.9a1.65 1.65 0 1 1 1.56-2.2L8 5.25Zm0 0h3.1a1.65 1.65 0 1 0-1.56-2.2L8 5.25ZM2 6h5.25v2.25H2V6Zm6.75 0H14v2.25H8.75V6ZM2.75 9.25h4.5v5H3.5a.75.75 0 0 1-.75-.75v-4.25Zm6 0h4.5v4.25a.75.75 0 0 1-.75.75H8.75v-5Z" />,
    "currentColor",
    props,
  );

TBenefits.displayName = "HeroUI.TBenefits";

export const TTracks = (props: TunepaneIconProps) =>
  renderSvg16(
    <>
      <rect height="4" rx="0.9" width="1.8" x="2" y="6" />
      <rect height="8" rx="0.9" width="1.8" x="4.8" y="4" />
      <rect height="12" rx="0.9" width="1.8" x="7.6" y="2" />
      <rect height="6" rx="0.9" width="1.8" x="10.4" y="5" />
      <rect height="4" rx="0.9" width="1.8" x="13.2" y="6" />
    </>,
    "currentColor",
    props,
  );

TTracks.displayName = "HeroUI.TTracks";

export const TDistribute = (props: TunepaneIconProps) =>
  renderSvg16(
    <>
      <path
        clipRule="evenodd"
        d="M7.15 11.75V8.6c0-.9-.36-1.76-1-2.4l-1.9-1.9v1.95h-1.7V1.8h4.45v1.7H5.05l1.95 1.95c.4.4.73.86.98 1.37.25-.51.58-.97.98-1.37L10.95 3.5H9V1.8h4.45v4.45h-1.7V4.3l-1.9 1.9c-.64.64-1 1.5-1 2.4v3.15h-1.7Z"
        fillRule="evenodd"
      />
      <rect height="1.6" rx="0.8" width="11" x="2.5" y="12.75" />
    </>,
    "currentColor",
    props,
  );

TDistribute.displayName = "HeroUI.TDistribute";
