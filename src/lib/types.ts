export interface Creator {
  id: string;
  name: string;
  avatar_url: string;
  follower_count: number;
  recent_post_count: number;
  isFollowed: boolean;
}

export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Follow {
  id: string;
  user_id: string;
  creator_id: string;
  created_at: string;
}
