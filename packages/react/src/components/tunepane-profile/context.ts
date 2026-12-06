import type {tunepaneProfileVariants} from "@heroui/styles";

import {createContext} from "react";

export type TunepaneProfileClassNames = Partial<
  Record<keyof ReturnType<typeof tunepaneProfileVariants>, string>
>;
export const ProfileClasses = createContext<TunepaneProfileClassNames>({});
