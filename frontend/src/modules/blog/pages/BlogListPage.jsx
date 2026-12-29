import React, { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import { BLOG_POSTS, BLOG_CATEGORIES } from "../data/posts";
import {
  FeaturedCard,
  PostCard,
  EmptyState,
  CategoryTabs,
} from "../components/BlogCards";

function BlogListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get("category");
  const activeCategory = BLOG_CATEGORIES.includes(requested) ? requested : "All";

  const filteredPosts = useMemo(() => {
    if (activeCategory === "All") return BLOG_POSTS;
    return BLOG_POSTS.filter((post) => post.category === activeCategory);
  }, [activeCategory]);

  const handleCategoryChange = (cat) => {
    if (cat === "All") setSearchParams({});
    else setSearchParams({ category: cat });
  };

  const [featured, ...rest] = filteredPosts;

  return (
    <div className="py-2 sm:py-4">
      <div className="mb-6 sm:mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-green-700">
          From the Marketplace
        </span>
        <h1 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 tracking-tight">
          Stories, tips, and updates
        </h1>
        <p className="mt-2 text-sm sm:text-base text-gray-600 max-w-2xl">
          Seller journeys, delivery know-how, seasonal picks and the latest
          news from Novexa.
        </p>
      </div>

      <CategoryTabs
        categories={BLOG_CATEGORIES}
        active={activeCategory}
        onChange={handleCategoryChange}
      />

      {filteredPosts.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-6">
          {featured && <FeaturedCard post={featured} wide heading="h2" />}
          {rest.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
              {rest.map((post) => (
                <PostCard key={post.id} post={post} heading="h3" />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default BlogListPage;
