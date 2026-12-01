"use client";

import {ChevronDown} from "@gravity-ui/icons";
import {Button, Dropdown, Header, Label, Separator} from "@heroui/react";

import {DESIGN_THEMES, useDesignTheme} from "@/hooks/use-design-theme";
import {useDictionary} from "@/hooks/use-dictionary";

const heroUIThemes = DESIGN_THEMES.filter(({id}) => id !== "tunepane");
const appThemes = DESIGN_THEMES.filter(({id}) => id === "tunepane");

function renderTheme({id, label}: (typeof DESIGN_THEMES)[number]) {
  return (
    <Dropdown.Item key={id} id={id} textValue={label}>
      <Label>{label}</Label>
      <Dropdown.ItemIndicator className="ms-auto" />
    </Dropdown.Item>
  );
}

export function SidebarThemeSelect() {
  const {active, current, selectTheme} = useDesignTheme();
  const {designTheme, myApps} = useDictionary().themes;

  return (
    <div className="mx-1 flex flex-col gap-1.5 border-y border-(--docs-divider) py-3">
      <span className="px-1 text-xs font-medium text-(--docs-fg-muted)">{designTheme}</span>
      <Dropdown>
        <Button
          aria-label={`${designTheme}, ${current.label}`}
          className="h-10 w-full justify-start gap-3 rounded-xl border border-(--docs-divider) bg-surface px-3"
          variant="secondary"
        >
          <span aria-hidden className="size-3 shrink-0 rounded-full bg-accent" />
          {current.label}
          <ChevronDown aria-hidden className="ms-auto size-4 text-muted" />
        </Button>
        <Dropdown.Popover className="w-(--trigger-width)" placement="bottom start">
          <Dropdown.Menu
            disallowEmptySelection
            aria-label={designTheme}
            selectedKeys={[active]}
            selectionMode="single"
            onSelectionChange={(keys) => {
              if (keys === "all") return;
              const [id] = keys;

              if (typeof id === "string") selectTheme(id);
            }}
          >
            <Dropdown.Section>
              <Header>HeroUI</Header>
              {heroUIThemes.map(renderTheme)}
            </Dropdown.Section>
            <Separator />
            <Dropdown.Section>
              <Header>{myApps}</Header>
              {appThemes.map(renderTheme)}
            </Dropdown.Section>
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    </div>
  );
}
