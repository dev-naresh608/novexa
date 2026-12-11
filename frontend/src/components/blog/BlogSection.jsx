import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { BLOG_POSTS, BLOG_CATEGORIES } from "@/modules/blog/data/posts";
import {
  FeaturedCard,
  PostCard,
  EmptyState,
  CategoryTabs,
} from "@/modules/blog/components/BlogCards";

export default function BlogSection({ posts = BLOG_POSTS }) {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredPosts = useMemo(() => {
    if (activeCategory === "All") return posts;
    return posts.filter((post) => post.category === activeCategory);
  }, [posts, activeCategory]);

  const [featured, ...rest] = filteredPosts;
  const sideRail = rest.slice(0, 2);
  const gridPosts = rest.slice(2, 5);

  return (
    <section className="bg-gray-50 py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-10">
      <div className="max-w-[100rem] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-green-700">
              From the Marketplace
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 tracking-tight">
              Stories, tips, and updates
            </h2>
          </div>
          <Link
            to="/blog"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-gray-700 hover:text-green-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500 focus-visible:outline-offset-2 rounded transition-colors"
          >
            View all posts
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category filter tabs */}
        <CategoryTabs
          categories={BLOG_CATEGORIES}
          active={activeCategory}
          onChange={setActiveCategory}
        />

        {filteredPosts.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {/* Top: featured + side rail */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                {featured && <FeaturedCard post={featured} />}
              </div>

              {sideRail.length > 0 && (
                <div className="flex flex-col gap-4">
                  {sideRail.map((post) => (
                    <PostCard key={post.id} post={post} compact />
                  ))}
                </div>
              )}
            </div>

            {/* Bottom row */}
            {gridPosts.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                {gridPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </>
        )}

        {/* Mobile view-all */}
        <div className="flex sm:hidden justify-center mt-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1 text-sm font-semibold text-gray-700 border border-gray-200 rounded-2xl px-5 py-2.5 hover:border-green-400 hover:text-green-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500 focus-visible:outline-offset-2 transition-colors"
          >
            View all posts
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}