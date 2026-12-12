export type Profile = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
};

export type Place = {
  id: string;
  name: string;
  city: string | null;
  country: string;
  latitude: number | null;
  longitude: number | null;
  created_by: string | null;
  created_at: string;
};

export type Review = {
  id: string;
  user_id: string;
  place_id: string;
  title: string;
  body: string;
  rating: number | null;
  photos: string[];
  view_count: number;
  like_count: number;
  comment_count: number;
  created_at: string;
};

export type HotReview = {
  id: string;
  title: string;
  excerpt: string;
  photos: string[];
  rating: number | null;
  view_count: number;
  like_count: number;
  comment_count: number;
  hot_score: number;
  created_at: string;
  place_id: string;
  place_name: string;
  city: string | null;
  country: string;
  latitude: number | null;
  longitude: number | null;
  author_id: string;
  username: string;
  avatar_url: string | null;
};

export type Comment = {
  id: string;
  review_id: string;
  user_id: string;
  body: string;
  created_at: string;
};
