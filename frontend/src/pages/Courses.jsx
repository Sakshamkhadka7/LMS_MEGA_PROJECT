import { useContext, useEffect, useMemo, useState } from "react";
import { BsFillCartFill } from "react-icons/bs";
import { FaArrowRightLong } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { CartContext } from "../context/AddToCart";
import { UserContext } from "../context/UserProvider";
import cloudinaryImage from "../utils/cloudinaryImage";
import { fetchPublicData } from "../utils/publicApiCache";

const API = import.meta.env.VITE_API_URL;
const CourseSkeleton = () => (
  <div
    className="overflow-hidden rounded-xl border border-slate-200 bg-white"
    aria-hidden="true"
  >
    <div className="h-44 animate-pulse bg-slate-200" />
    <div className="space-y-3 p-5">
      <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
      <div className="h-4 w-1/3 animate-pulse rounded bg-slate-100" />
      <div className="h-10 animate-pulse rounded bg-slate-100" />
    </div>
  </div>
);

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("All");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { dispatch } = useContext(CartContext);
  const { user } = useContext(UserContext);

  useEffect(() => {
    let active = true;
    fetchPublicData(`${API}/api/v1/course/getAllCourses`)
      .then((data) => active && setCourses(data))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const filteredCourses = useMemo(() => {
    const result = courses.filter(
      (course) =>
        (course.title || "").toLowerCase().includes(search.toLowerCase()) &&
        (level === "All" || course.level === level),
    );
    return [...result].sort((a, b) =>
      sort === "priceLow"
        ? a.fee - b.fee
        : sort === "priceHigh"
          ? b.fee - a.fee
          : new Date(b.createdAt) - new Date(a.createdAt),
    );
  }, [courses, search, level, sort]);

  const addToCart = (course) => {
    if (!user) {
      toast.info("Please log in to add a course to your cart.");
      navigate("/login");
      return;
    }
    dispatch({ type: "addToCart", payload: course });
  };

  return (
    <main className="min-h-screen bg-slate-50 py-10">
      <section className="mx-auto max-w-6xl px-5">
        <div className="mb-8 max-w-2xl">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
            Build practical skills
          </p>
          <h1 className="text-3xl font-bold text-slate-900 md:text-4xl">
            Explore our courses
          </h1>
          <p className="mt-3 text-slate-600">
            Learn with structured lessons and guidance from experienced
            instructors.
          </p>
        </div>
        <div className="mb-8 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_180px_180px]">
          <label className="sr-only" htmlFor="course-search">
            Search courses
          </label>
          <input
            id="course-search"
            type="search"
            placeholder="Search courses"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
          <select
            aria-label="Filter by level"
            value={level}
            onChange={(event) => setLevel(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2.5"
          >
            <option value="All">All levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <select
            aria-label="Sort courses"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2.5"
          >
            <option value="newest">Newest first</option>
            <option value="priceLow">Price: low to high</option>
            <option value="priceHigh">Price: high to low</option>
          </select>
        </div>
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
          >
            {error}. Please try again shortly.
          </div>
        )}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading &&
            Array.from({ length: 6 }, (_, index) => (
              <CourseSkeleton key={index} />
            ))}
          {!loading &&
            !error &&
            filteredCourses.map((course) => (
              <article
                key={course._id}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <img
                  src={cloudinaryImage(course.thumbnail, 600)}
                  alt={course.title}
                  className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="p-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                      {course.level}
                    </span>
                    <span className="text-sm text-slate-500">
                      {course.duration}
                    </span>
                  </div>
                  <h2 className="min-h-14 text-lg font-semibold text-slate-900">
                    {course.title}
                  </h2>
                  <p className="mt-2 text-lg font-bold text-blue-700">
                    Rs. {Number(course.fee).toLocaleString()}
                  </p>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <button
                      onClick={() => addToCart(course)}
                      className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      <BsFillCartFill /> Add to cart
                    </button>
                    <button
                      onClick={() =>
                        navigate("/courseDetail", { state: course })
                      }
                      className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700"
                    >
                      Details <FaArrowRightLong />
                    </button>
                  </div>
                </div>
              </article>
            ))}
        </div>
        {!loading && !error && filteredCourses.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
            No courses match your filters.
          </div>
        )}
      </section>
    </main>
  );
};
export default Courses;
