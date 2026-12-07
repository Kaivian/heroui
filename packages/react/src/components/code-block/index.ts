import type {ComponentProps} from "react";

import {CodeBlockCode, CodeBlockCopyButton, CodeBlockHeader, CodeBlockRoot} from "./code-block";

/* -------------------------------------------------------------------------------------------------
 * Compound Component
 * -----------------------------------------------------------------------------------------------*/
export const CodeBlock = Object.assign(CodeBlockRoot, {
  Code: CodeBlockCode,
  CopyButton: CodeBlockCopyButton,
  Header: CodeBlockHeader,
  Root: CodeBlockRoot,
});

export type CodeBlock = {
  CodeProps: ComponentProps<typeof CodeBlockCode>;
  CopyButtonProps: ComponentProps<typeof CodeBlockCopyButton>;
  HeaderProps: ComponentProps<typeof CodeBlockHeader>;
  Props: ComponentProps<typeof CodeBlockRoot>;
  RootProps: ComponentProps<typeof CodeBlockRoot>;
};

/* -------------------------------------------------------------------------------------------------
 * Named Component
 * -----------------------------------------------------------------------------------------------*/
export {CodeBlockCode, CodeBlockCopyButton, CodeBlockHeader, CodeBlockRoot};

export type {
  CodeBlockCodeProps,
  CodeBlockCopyButtonProps,
  CodeBlockHeaderProps,
  CodeBlockRootProps,
  CodeBlockRootProps as CodeBlockProps,
} from "./code-block";

/* -------------------------------------------------------------------------------------------------
 * Variants
 * -----------------------------------------------------------------------------------------------*/
export {codeBlockVariants} from "@heroui/styles";

export type {CodeBlockVariants} from "@heroui/styles";
