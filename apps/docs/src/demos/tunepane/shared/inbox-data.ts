export type TunePaneNotificationItem =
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

export interface TunePaneMessageItem {
  date: string;
  id: string;
  isOfficial?: boolean;
  preview: string;
  sender: string;
  verified?: boolean;
}

export const MOCK_NOTIFICATIONS: readonly TunePaneNotificationItem[] = [
  {
    action: "liked your track",
    actor: "Theluc",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/blue.jpg",
    id: "notif-1",
    time: "6 hours ago",
    track: "House Sang Chảnh - Style VAVH ...",
    type: "track",
  },
  {
    actor: "Melodic House & Techno Anthem",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/red.jpg",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg",
    comment: "@th-l-c-o-n: 🔥 🔥 ",
    id: "notif-2",
    time: "4 May 2026",
    type: "mention",
  },
  {
    actor: "BTNPQ CONNECT",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/green.jpg",
    id: "notif-3",
    initialFollowing: true,
    time: "25 December 2025",
    type: "follow",
  },
  {
    actor: "Mạnh Tùng",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg",
    id: "notif-4",
    initialFollowing: false,
    time: "18 August 2024",
    type: "follow",
  },
  {
    actor: "Dantronix",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/blue.jpg",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    comment: "@th-l-c-o-n: Pls DM on instagr...",
    id: "notif-5",
    time: "24 March 2026",
    type: "mention",
  },
  {
    action: "reposted your track",
    actor: "Theluc",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/green.jpg",
    id: "notif-6",
    time: "6 hours ago",
    track: "Tiên Cảnh Trần Gian - VeeDee T...",
    type: "track",
  },
  {
    action: "liked your track",
    actor: "Theluc",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/red.jpg",
    id: "notif-7",
    time: "6 hours ago",
    track: "174K Lộn Xộn - Vietmix Vinahou...",
    type: "track",
  },
  {
    action: "liked your track",
    actor: "Theluc",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg",
    id: "notif-8",
    time: "6 hours ago",
    track: "Foreign Sound Vol.1 - Bass Tec...",
    type: "track",
  },
];

export const MOCK_MESSAGES: readonly TunePaneMessageItem[] = [
  {
    date: "13 September 2026",
    id: "msg-1",
    isOfficial: true,
    preview: 'Hi PowD, It looks like your track "Girl Pho - Quynh Anh S...',
    sender: "Tunepane",
    verified: true,
  },
  {
    date: "26 July 2026",
    id: "msg-2",
    isOfficial: false,
    preview: "HI A&R, Thank you for your interest! I'm definitely open ...",
    sender: "Deleted user",
    verified: false,
  },
];
