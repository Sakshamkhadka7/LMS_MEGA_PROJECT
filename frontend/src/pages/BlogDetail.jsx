import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import cloudinaryImage from "../utils/cloudinaryImage";


const BlogDetail = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[var(--color-background)] text-slate-600">
        Blog not found
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--color-background)] py-8">

      {/* 🔙 Back Button */}
      <div className="max-w-4xl mx-auto p-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-[var(--color-primary)] hover:underline"
        >
          <FaArrowLeft /> Back to Blogs
        </button>
      </div>

      {/* 🔷 Blog Container */}
      <article className="max-w-4xl mx-auto bg-white rounded-xl border border-[var(--color-border)] overflow-hidden">

        {/* 🔷 Image */}
        {state.image && (
          <img
            src={cloudinaryImage(state.image, 1200)}
            alt={state.title}
            className="w-full h-72 object-cover"
            fetchPriority="high"
            decoding="async"
          />
        )}

        {/* 🔷 Content */}
        <div className="p-6 md:p-10">

          {/* Category */}
          <span className="text-xs px-3 py-1 bg-[var(--color-accent)] text-[var(--color-primary)] rounded-full">
            {state.category || "General"}
          </span>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-heading)] mt-4 leading-snug">
            {state.title}
          </h1>

          {/* Meta Info */}
          <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
            <span>
              {new Date(state.createdAt).toLocaleDateString()}
            </span>
          </div>

          {/* Divider */}
          <hr className="my-6" />

          {/* Content */}
          <div className="text-gray-700 leading-relaxed text-[15px] whitespace-pre-line">
            {state.content}
          </div>
        </div>
      </article>

      {/* 🔷 Bottom Spacing */}
      <div className="h-10"></div>
    </main>
  );
};

export default BlogDetail;
