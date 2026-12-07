"use client";

import type {CodeBlockVariants} from "@heroui/styles";
import type {ComponentPropsWithRef, MouseEvent} from "react";

import {codeBlockVariants} from "@heroui/styles";
import {createContext, use, useCallback, useEffect, useMemo, useRef, useState} from "react";

import {composeSlotClassName} from "../../utils/compose";

/* -------------------------------------------------------------------------------------------------
 * Icons
 * -----------------------------------------------------------------------------------------------*/
const CopyIcon = () => (
  <svg
    aria-hidden="true"
    fill="none"
    height={14}
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    viewBox="0 0 24 24"
    width={14}
  >
    <rect height={14} rx={2} ry={2} width={14} x={8} y={8} />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

const CheckIcon = () => (
  <svg
    aria-hidden="true"
    fill="none"
    height={14}
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    viewBox="0 0 24 24"
    width={14}
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

/* -------------------------------------------------------------------------------------------------
 * CodeBlock Context
 * -----------------------------------------------------------------------------------------------*/
interface CodeBlockContextValue {
  slots?: ReturnType<typeof codeBlockVariants>;
}

const CodeBlockContext = createContext<CodeBlockContextValue>({});

/* -------------------------------------------------------------------------------------------------
 * CodeBlock Root
 * -----------------------------------------------------------------------------------------------*/
interface CodeBlockRootProps extends ComponentPropsWithRef<"div"> {}

const CodeBlockRoot = ({children, className, ref, ...props}: CodeBlockRootProps) => {
  const slots = useMemo(() => codeBlockVariants(), []);
  const contextValue = useMemo(() => ({slots}), [slots]);

  return (
    <CodeBlockContext value={contextValue}>
      <div
        ref={ref}
        className={composeSlotClassName(slots.base, className)}
        data-slot="code-block"
        {...props}
      >
        {children}
      </div>
    </CodeBlockContext>
  );
};

CodeBlockRoot.displayName = "HeroUI.CodeBlock";

/* -------------------------------------------------------------------------------------------------
 * CodeBlock Header
 * -----------------------------------------------------------------------------------------------*/
interface CodeBlockHeaderProps extends ComponentPropsWithRef<"div"> {}

const CodeBlockHeader = ({children, className, ref, ...props}: CodeBlockHeaderProps) => {
  const {slots} = use(CodeBlockContext);
  const resolvedSlots = useMemo(() => slots ?? codeBlockVariants(), [slots]);

  return (
    <div
      ref={ref}
      className={composeSlotClassName(resolvedSlots.header, className)}
      data-slot="code-block-header"
      {...props}
    >
      {children}
    </div>
  );
};

CodeBlockHeader.displayName = "HeroUI.CodeBlock.Header";

/* -------------------------------------------------------------------------------------------------
 * CodeBlock Code
 * -----------------------------------------------------------------------------------------------*/
interface CodeBlockCodeProps extends Omit<ComponentPropsWithRef<"div">, "children"> {
  /** Code string to highlight and render. */
  code: string;
  /** Shiki language identifier. @default "plaintext" */
  language?: string;
  /** Shiki theme name. When omitted, uses dual light/dark themes. */
  theme?: string;
}

const CodeBlockCode = ({
  className,
  code,
  language = "plaintext",
  ref,
  theme,
  ...props
}: CodeBlockCodeProps) => {
  const {slots} = use(CodeBlockContext);
  const resolvedSlots = useMemo(() => slots ?? codeBlockVariants(), [slots]);
  const [highlighted, setHighlighted] = useState<{
    code: string;
    html: string;
    language: string;
    theme: string | undefined;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function highlight() {
      try {
        const {codeToHtml} = await import("shiki");
        const html = theme
          ? await codeToHtml(code, {lang: language, theme} as Parameters<typeof codeToHtml>[1])
          : await codeToHtml(code, {
              defaultColor: false,
              lang: language,
              themes: {
                dark: "github-dark",
                light: "github-light",
              },
            } as Parameters<typeof codeToHtml>[1]);

        if (!cancelled) {
          setHighlighted({code, html, language, theme});
        }
      } catch {
        // Fallback to plain pre/code rendering when shiki or language is unavailable
      }
    }

    void highlight();

    return () => {
      cancelled = true;
    };
  }, [code, language, theme]);

  const activeHtml =
    highlighted &&
    highlighted.code === code &&
    highlighted.language === language &&
    highlighted.theme === theme
      ? highlighted.html
      : null;

  const resolvedClassName = composeSlotClassName(resolvedSlots.code, className);

  if (activeHtml) {
    return (
      <div
        ref={ref}
        className={resolvedClassName}
        dangerouslySetInnerHTML={{__html: activeHtml}}
        data-language={language}
        data-slot="code-block-code"
        {...props}
      />
    );
  }

  return (
    <div
      ref={ref}
      className={resolvedClassName}
      data-language={language}
      data-slot="code-block-code"
      {...props}
    >
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
};

CodeBlockCode.displayName = "HeroUI.CodeBlock.Code";

/* -------------------------------------------------------------------------------------------------
 * CodeBlock CopyButton
 * -----------------------------------------------------------------------------------------------*/
interface CodeBlockCopyButtonProps extends Omit<ComponentPropsWithRef<"button">, "children"> {
  /** Code copied to clipboard when clicked. */
  code: string;
  /** Accessible label for the copy button. @default "Copy code" */
  "aria-label"?: string;
  /** Additional CSS class names. */
  className?: string;
}

const CodeBlockCopyButton = ({
  "aria-label": ariaLabel = "Copy code",
  className,
  code,
  onClick,
  ref,
  type = "button",
  ...props
}: CodeBlockCopyButtonProps) => {
  const {slots} = use(CodeBlockContext);
  const resolvedSlots = useMemo(() => slots ?? codeBlockVariants(), [slots]);
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);

      if (event.defaultPrevented) {
        return;
      }

      try {
        void navigator.clipboard?.writeText(code)?.catch(() => {});
      } catch {
        // Ignore clipboard errors in restricted environments
      }

      setCopied(true);

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    },
    [code, onClick],
  );

  return (
    <button
      ref={ref}
      aria-label={ariaLabel}
      className={composeSlotClassName(resolvedSlots.copyButton, className)}
      data-copied={copied ? "true" : undefined}
      data-slot="code-block-copy-button"
      type={type}
      onClick={handleClick}
      {...props}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </button>
  );
};

CodeBlockCopyButton.displayName = "HeroUI.CodeBlock.CopyButton";

/* -------------------------------------------------------------------------------------------------
 * Exports
 * -----------------------------------------------------------------------------------------------*/
export {CodeBlockCode, CodeBlockCopyButton, CodeBlockHeader, CodeBlockRoot};

export type {
  CodeBlockCodeProps,
  CodeBlockCopyButtonProps,
  CodeBlockHeaderProps,
  CodeBlockRootProps,
  CodeBlockVariants,
};
