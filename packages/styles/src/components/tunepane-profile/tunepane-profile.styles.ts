import type {VariantProps} from "tailwind-variants";

import {tv} from "tailwind-variants";

export const tunepaneProfileVariants = tv({
  defaultVariants: {variant: "card"},
  slots: {
    actions: "tunepane-profile__actions",
    avatar: "tunepane-profile__avatar",
    avatarActions: "tunepane-profile__avatar-actions",
    badge: "tunepane-profile__badge",
    banner: "tunepane-profile__banner",
    base: "tunepane-profile",
    body: "tunepane-profile__body",
    content: "tunepane-profile__content",
    feed: "tunepane-profile__feed",
    identity: "tunepane-profile__identity",
    location: "tunepane-profile__location",
    name: "tunepane-profile__name",
    navigation: "tunepane-profile__navigation",
    sidebar: "tunepane-profile__sidebar",
    subtitle: "tunepane-profile__subtitle",
    toolbar: "tunepane-profile__toolbar",
    verification: "tunepane-profile__verification",
  },
  variants: {
    variant: {card: {base: "tunepane-profile--card"}, page: {base: "tunepane-profile--page"}},
  },
});
export type TunepaneProfileVariants = VariantProps<typeof tunepaneProfileVariants>;
