"use client";

import type {SearchBarVariantProps} from "./search-bar.styles";

import React from "react";

import {SearchBarVariants} from "./search-bar.styles";

export interface SearchBarProps extends SearchBarVariantProps {
  children?: React.ReactNode;
  className?: string;
}

export const SearchBar = React.forwardRef<HTMLDivElement, SearchBarProps>(
  ({children, className, ...props}, ref) => {
    return (
      <div ref={ref} className={SearchBarVariants({className, ...props})}>
        {children}
      </div>
    );
  },
);

SearchBar.displayName = "HeroUI.SearchBar";
