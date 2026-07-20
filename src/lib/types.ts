export interface Post {
  id: string;
  content: string;
  likes: number;
  views: number;
  createdAt: string;
  isLiked: boolean;
}

export interface Creator {
  id: string;
  name: string;
  avatar_url: string;
  follower_count: number;
  recent_post_count: number;
  isFollowed: boolean;
  recentPost: Post;
  fetchedAt?: string;
  bio?: string;
}


