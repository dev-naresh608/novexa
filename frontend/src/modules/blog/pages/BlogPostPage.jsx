import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { getPostBySlug, getRelatedPosts } from "../data/posts";
import { CategoryTag, PostMeta, PostCard } from "../components/BlogCards";
import BlogImage from "../components/BlogImage";
import NotFound from "@/pages/NotFound";

function Block({ block }) {
  switch (block.type) {
    case "h2":
      return (
        <h2 className="mt-8 mb-3 text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
          {block.text}
        </h2>
      );
    case "ul":
      return (
        <ul className="my-4 space-y-2 pl-5 list-disc marker:text-green-600 text-gray-700 leading-relaxed">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "quote":
      return (
        <blockquote className="my-6 border-l-4 border-green-600 bg-green-50/60 rounded-r-xl px-5 py-4">
          <p className="text-base sm:text-lg font-medium text-gray-800 italic">
            “{block.text}”
          </p>
          {block.by && (
            <footer className="mt-2 text-sm text-gray-500">— {block.by}</footer>
          )}
        </blockquote>
      );
    case "p":
    default:
      return (
        <p className="my-4 text-gray-700 leading-relaxed">{block.text}</p>
      );
  }
}

function BlogPostPage() {
  const { slug } = useParams();
  const post = getPostBySlug(slug);

  if (!post) return <NotFound />;

  const related = getRelatedPosts(post);

  return (
    <div className="py-2 sm:py-4 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_20rem] gap-x-10 gap-y-10 items-start">
      <article className="min-w-0">
        <Link
          to="/blog"
          className="flex w-fit items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-green-700 transition-colors mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          All posts
        </Link>

        <Link to={`/blog?category=${encodeURIComponent(post.category)}`}>
          <CategoryTag>{post.category}</CategoryTag>
        </Link>
        <h1 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight tracking-tight">
          {post.title}
        </h1>
        <p className="mt-3 text-base sm:text-lg text-gray-600 leading-relaxed">
          {post.excerpt}
        </p>
        <PostMeta author={post.author} date={post.date} readTime={post.readTime} />

        <div className="mt-6 overflow-hidden rounded-2xl bg-gray-100">
          <BlogImage
            src={post.image}
            alt={post.title}
            variant="hero"
            eager
            className="w-full h-56 sm:h-80 lg:h-96 object-cover"
          />
        </div>

        <div className="mt-4 text-[15px] sm:text-base max-w-4xl">
          {post.body.map((block, i) => (
            <Block key={i} block={block} />
          ))}
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t xl:border-t-0 border-gray-200 pt-8 xl:pt-0">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 pb-5">
            Keep reading
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 gap-6">
            {related.map((p) => (
              <PostCard key={p.id} post={p} heading="h3" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default BlogPostPage;
