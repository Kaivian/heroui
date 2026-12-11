"use client";

import type {TunepaneMenuItem} from "./navigation-data";
import type {Dropdown} from "../dropdown";
import type {ListBox} from "../list-box";

import {Plus} from "lucide-react";

import {Label} from "../label";
import {TunepaneCredit} from "../tunepane-icons";

type MenuItem = typeof Dropdown.Item | typeof ListBox.Item;

export function renderMenuItems(
  Item: MenuItem,
  items: readonly TunepaneMenuItem[],
  compact = false,
) {
  return items.map(({icon: Icon, id, label}) => (
    <Item
      key={id ?? label}
      className={compact ? undefined : "tunepane-navigation-bar__menu-item"}
      id={id ?? label}
      textValue={label}
    >
      {!!Icon && <Icon aria-hidden="true" className="tunepane-navigation-bar__menu-icon" />}
      <Label>{label}</Label>
    </Item>
  ));
}

export function renderCredits(Item: MenuItem, credits = 0) {
  const label = `${credits} Credits`;

  return (
    <Item className="tunepane-navigation-bar__menu-item" id="Credits" textValue={label}>
      <TunepaneCredit className="tunepane-navigation-bar__credit-icon" />
      <Label>{label}</Label>
      <Plus aria-hidden="true" className="tunepane-navigation-bar__add-credit" />
    </Item>
  );
}
