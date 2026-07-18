import type { Creator } from "./types";

const creators: Creator[] = [
  {
    id: "c1",
    name: "Alex Rivera",
    avatar_url: "/avatars/alex.jpg",
    follower_count: 28400,
    recent_post_count: 142,
    isFollowed: false,
  },
  {
    id: "c2",
    name: "Sarah Chen",
    avatar_url: "/avatars/sarah.jpg",
    follower_count: 15300,
    recent_post_count: 89,
    isFollowed: false,
  },
  {
    id: "c3",
    name: "Marcus Johnson",
    avatar_url: "/avatars/marcus.jpg",
    follower_count: 42100,
    recent_post_count: 231,
    isFollowed: false,
  },
  {
    id: "c4",
    name: "Yuki Tanaka",
    avatar_url: "/avatars/yuki.jpg",
    follower_count: 9800,
    recent_post_count: 56,
    isFollowed: false,
  },
  {
    id: "c5",
    name: "Priya Patel",
    avatar_url: "/avatars/priya.jpg",
    follower_count: 31200,
    recent_post_count: 178,
    isFollowed: false,
  },
  {
    id: "c6",
    name: "Oluwaseun Adeyemi",
    avatar_url: "/avatars/seun.jpg",
    follower_count: 7600,
    recent_post_count: 43,
    isFollowed: false,
  },
  {
    id: "c7",
    name: "Emma Williams",
    avatar_url: "/avatars/emma.jpg",
    follower_count: 19800,
    recent_post_count: 112,
    isFollowed: false,
  },
  {
    id: "c8",
    name: "Carlos Mendez",
    avatar_url: "/avatars/carlos.jpg",
    follower_count: 24700,
    recent_post_count: 95,
    isFollowed: false,
  },
  {
    id: "c9",
    name: "Aisha Mohammed",
    avatar_url: "/avatars/aisha.jpg",
    follower_count: 18500,
    recent_post_count: 134,
    isFollowed: false,
  },
  {
    id: "c10",
    name: "Liam O'Brien",
    avatar_url: "/avatars/liam.jpg",
    follower_count: 5600,
    recent_post_count: 28,
    isFollowed: false,
  },
  {
    id: "c11",
    name: "Zara Khan",
    avatar_url: "/avatars/zara.jpg",
    follower_count: 33900,
    recent_post_count: 201,
    isFollowed: false,
  },
  {
    id: "c12",
    name: "David Kim",
    avatar_url: "/avatars/david.jpg",
    follower_count: 12200,
    recent_post_count: 67,
    isFollowed: false,
  },
];

export function getAllCreators(): Creator[] {
  return creators.map((c) => ({ ...c }));
}

export function getCreatorById(id: string): Creator | undefined {
  return creators.find((c) => c.id === id);
}
