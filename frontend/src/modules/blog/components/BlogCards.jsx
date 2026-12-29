import React from "react";
import { Link } from "react-router-dom";
import { Clock } from "lucide-react";
import BlogImage from "./BlogImage";

export function CategoryTag({ children }) {
  return (
    <span className="inline-flex items-center text-[11px] font-semibold uppercase tracking-wide text-green-700 bg-green-50 px-2.5 py-1 rounded-full">
      {children}
    </span>
  );
}

export function PostMeta({ author, date, readTime }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500 mt-3">
      <span className="flex items-center justify-center h-5 w-5 rounded-full bg-gray-200 text-[10px] font-semibold text-gray-600">
        {author.charAt(0)}
      </span>
      <span className="font-medium text-gray-700">{author}</span>
      <span className="text-gray-300">•</span>
      <span>{date}</span>
      <span className="text-gray-300">•</span>
      <span className="flex items-center gap-1">
        <Clock className="w-3 h-3" />
        {readTime}
      </span>
    </div>
  );
}

export function FeaturedCard({ post, wide = false, heading = "h3" }) {
  const Heading = heading;
  return (
    <Link
      to={`/blog/${post.slug}`}
      className={`group relative flex flex-col ${wide ? "lg:flex-row" : ""} overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500 focus-visible:outline-offset-2 transition-shadow duration-300`}
    >
      <div className={`relative h-52 sm:h-64 lg:h-80 overflow-hidden ${wide ? "lg:w-3/5 shrink-0" : ""}`}>
        <BlogImage
          src={post.image}
          alt={post.title}
          variant="featured"
          eager={wide}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-4 left-4">
          <CategoryTag>{post.category}</CategoryTag>
        </div>
      </div>

      <div className={`flex flex-col p-5 sm:p-6 ${wide ? "lg:justify-center lg:p-10" : ""}`}>
        <Heading className="text-xl sm:text-2xl font-bold text-gray-900 leading-snug group-hover:text-green-700 transition-colors">
          {post.title}
        </Heading>
        {post.excerpt && (
          <p className="mt-2 text-sm text-gray-600 leading-relaxed line-clamp-2">
            {post.excerpt}
          </p>
        )}
        <PostMeta author={post.author} date={post.date} readTime={post.readTime} />
      </div>
    </Link>
  );
}

export function PostCard({ post, compact = false, heading = "h4" }) {
  const Heading = heading;
  return (
    <Link
      to={`/blog/${post.slug}`}
      className={`group flex ${
        compact ? "flex-row items-center gap-4" : "flex-col"
      } rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500 focus-visible:outline-offset-2 transition-shadow duration-300 overflow-hidden`}
    >
      <div
        className={`relative overflow-hidden shrink-0 ${
          compact ? "h-20 w-24 sm:h-24 sm:w-28 rounded-xl m-3" : "h-44 sm:h-40 w-full"
        }`}
      >
        <BlogImage
          src={post.image}
          alt={post.title}
          variant={compact ? "thumb" : "card"}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      <div className={`flex flex-col min-w-0 ${compact ? "py-3 pr-4 items-start" : "p-5"}`}>
        <CategoryTag>{post.category}</CategoryTag>
        <Heading
          className={`mt-2 font-semibold text-gray-900 leading-snug group-hover:text-green-700 transition-colors ${
            compact ? "text-sm line-clamp-2" : "text-base line-clamp-2"
          }`}
        >
          {post.title}
        </Heading>
        {!compact && (
          <PostMeta author={post.author} date={post.date} readTime={post.readTime} />
        )}
      </div>
    </Link>
  );
}

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 border border-dashed border-gray-200 rounded-2xl bg-white">
      <p className="font-semibold text-gray-700">No posts in this category yet</p>
      <p className="text-sm text-gray-500 mt-1">Check back soon, or browse another category.</p>
    </div>
  );
}

export function CategoryTabs({ active, onChange, categories }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8 -mx-1 px-1 scrollbar-hide">
      {categories.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onChange(cat)}
          className={`shrink-0 text-sm font-medium px-4 py-2 rounded-full border transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500 focus-visible:outline-offset-2 ${
            active === cat
              ? "bg-green-700 text-white border-green-700"
              : "bg-white text-gray-600 border-gray-200 hover:border-green-400 hover:text-green-700"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
