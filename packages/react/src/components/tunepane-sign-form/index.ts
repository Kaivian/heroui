import type {TunepaneSignFormProps} from "./tunepane-sign-form";

import {TunepaneSignAction} from "./action";
import {TunepaneSignFormRoot} from "./tunepane-sign-form";

export const TunepaneSignForm = Object.assign(TunepaneSignFormRoot, {
  Root: TunepaneSignFormRoot,
  Action: TunepaneSignAction,
});
export type TunepaneSignForm = {Props: TunepaneSignFormProps; RootProps: TunepaneSignFormProps};
export {TunepaneSignFormRoot};
export type {TunepaneSignFormProps, TunepaneSignFormProps as TunepaneSignFormRootProps};
export {GoogleIcon as TunepaneGoogleIcon} from "./google-icon";
