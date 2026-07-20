const likes = new Map<string, boolean>();

export function setLike(postId: string, liked: boolean) {
  likes.set(postId, liked);
}

export function getLikes(): Map<string, boolean> {
  return likes;
}


