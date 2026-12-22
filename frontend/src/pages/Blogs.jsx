import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { CardSkeleton } from "../components/Skeleton";
import cloudinaryImage from "../utils/cloudinaryImage";
import { fetchPublicData } from "../utils/publicApiCache";

const API = import.meta.env.VITE_API_URL;

const Blogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    fetchPublicData(`${API}/api/v1/blog/getBlog`)
      .then((data) => active && setBlogs(Array.isArray(data) ? data : []))
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load blogs.");
          toast.error("Unable to load blogs");
        }
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [retryCount]);

  return (
    <main className="min-h-screen bg-[var(--color-background)] py-12">
      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-semibold text-[var(--color-primary)]">News and insights</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-heading)] sm:text-4xl">Learn beyond the classroom</h1>
          <p className="mt-3 leading-7 text-slate-600">Explore practical articles, institute updates and career guidance.</p>
        </div>

        {error && <div role="alert" className="mb-8 border border-[var(--color-border)] bg-white p-8 text-center"><p>{error}</p><button onClick={() => { setLoading(true); setError(""); setRetryCount((count) => count + 1); }} className="mt-4 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)]">Try again</button></div>}

        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {loading && [1, 2, 3, 4, 5, 6].map((item) => <CardSkeleton key={item} />)}
          {!loading && !error && blogs.map((blog) => (
            <article key={blog._id} onClick={() => navigate("/blogDetail", { state: blog })} className="cursor-pointer overflow-hidden rounded-xl border border-[var(--color-border)] bg-white transition-transform duration-200 hover:-translate-y-1 hover:border-[var(--color-primary)]">
              {blog.image ? <img src={cloudinaryImage(blog.image, 700)} alt={blog.title} className="h-48 w-full object-cover" loading="lazy" decoding="async" /> : <div className="h-48 bg-[var(--color-accent)]" />}
              <div className="flex min-h-64 flex-col p-5">
                <span className="w-fit rounded-full bg-[var(--color-accent)] px-3 py-1 text-xs font-medium text-[var(--color-primary)]">{blog.category || "General"}</span>
                <h2 className="mt-4 line-clamp-2 text-xl font-semibold text-[var(--color-heading)]">{blog.title}</h2>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{blog.content}</p>
                <div className="mt-auto flex items-center justify-between pt-6 text-xs text-slate-500"><span>{new Date(blog.createdAt).toLocaleDateString()}</span><span className="font-semibold text-[var(--color-primary)]">Read more →</span></div>
              </div>
            </article>
          ))}
        </div>
        {!loading && !error && blogs.length === 0 && <div className="border border-dashed border-[var(--color-border)] bg-white p-10 text-center">No blogs are available yet.</div>}
      </section>
    </main>
  );
};

export default Blogs;
