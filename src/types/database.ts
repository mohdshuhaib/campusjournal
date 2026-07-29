export interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  created_at: string;
}

export interface Author {
  id: string;
  name: string;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  cover_image_url: string | null;
  author_id: string | null;
  category_id: string | null;
  views_count: number;
  average_rating: number;
  ratings_count: number;
  published_at: string | null;
  created_at: string;
}

export interface Rating {
  id: string;
  article_id: string;
  user_hash: string;
  rating_value: number;
  created_at: string;
}
