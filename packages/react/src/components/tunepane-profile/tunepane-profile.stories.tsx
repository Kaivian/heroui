import {useState} from "react";

import {TunepaneProfile} from "./index";

export default {title: "Components/TunepaneProfile", component: TunepaneProfile};
const user = {displayName: "Klangwerk", city: "Berlin", isVerified: true, plan: "pro" as const};

export const Visitor = () => <TunepaneProfile user={user} />;
export function Owner() {
  const [customBadge, setBadge] = useState<string | null>(null);

  return (
    <TunepaneProfile
      editable
      user={{...user, customBadge}}
      variant="page"
      onCustomBadgeChange={setBadge}
    >
      <TunepaneProfile.Toolbar>
        <TunepaneProfile.Navigation aria-label="Profile">
          <a aria-current="page" href="#tracks">
            Tracks
          </a>
        </TunepaneProfile.Navigation>
      </TunepaneProfile.Toolbar>
      <TunepaneProfile.Body>
        <TunepaneProfile.Feed id="tracks">No tracks yet</TunepaneProfile.Feed>
        <TunepaneProfile.Sidebar>Berlin</TunepaneProfile.Sidebar>
      </TunepaneProfile.Body>
    </TunepaneProfile>
  );
}
