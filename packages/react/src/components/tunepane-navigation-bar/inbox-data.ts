export type TunepaneNotificationItem =
  | {
      action: "liked your track" | "reposted your track";
      actor: string;
      actorAvatarUrl: string;
      artworkUrl: string;
      id: string;
      time: string;
      track: string;
      type: "track";
    }
  | {
      actor: string;
      actorAvatarUrl: string;
      artworkUrl: string;
      comment: string;
      id: string;
      time: string;
      type: "mention";
    }
  | {
      actor: string;
      actorAvatarUrl: string;
      id: string;
      initialFollowing: boolean;
      time: string;
      type: "follow";
    };

export interface TunepaneMessageItem {
  date: string;
  id: string;
  isOfficial?: boolean;
  preview: string;
  sender: string;
  verified?: boolean;
}
