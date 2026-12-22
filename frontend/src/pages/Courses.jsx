import { useContext, useEffect, useState } from "react";
import { BsFillCartFill } from "react-icons/bs";
import { FaArrowRightLong } from "react-icons/fa6";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { CartContext } from "../context/AddToCart";
import { UserContext } from "../context/UserProvider";
import cloudinaryImage from "../utils/cloudinaryImage";
import { fetchPublicData } from "../utils/publicApiCache";

const API = import.meta.env.VITE_API_URL;

// Course skeleton loading
const CourseSkeleton = () => {
  return (
    <div
      className="overflow-hidden rounded-md border border-slate-200 bg-white"
      aria-hidden="true"
    >
      <div className="aspect-[4/3] animate-pulse bg-slate-200" />

      <div className="space-y-4 p-4">
        <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />

        <div className="h-5 w-full animate-pulse rounded bg-slate-200" />

        <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />

        <div className="h-5 w-1/3 animate-pulse rounded bg-slate-200" />

        <div className="grid grid-cols-2 gap-3">
          <div className="h-10 animate-pulse rounded bg-slate-200" />
          <div className="h-10 animate-pulse rounded bg-slate-200" />
        </div>
      </div>
    </div>
  );
};

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("All");
  const [maxPrice, setMaxPrice] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);
  const [sort, setSort] = useState("newest");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const { dispatch } = useContext(CartContext);
  const { user } = useContext(UserContext);

  // Fetch all courses
  useEffect(() => {
    let active = true;

    const getCourses = async () => {
      try {
        const data = await fetchPublicData(
          `${API}/api/v1/course/getAllCourses`
        );

        if (active) {
          setCourses(data);
        }
      } catch (error) {
        if (active) {
          setError(error.message || "Failed to load courses");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    getCourses();

    return () => {
      active = false;
    };
  }, []);

  // Filter courses
  const filteredCourses = courses.filter((course) => {
    const matchesSearch = (course.title || "")
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesLevel =
      level === "All" || course.level === level;

    const matchesPrice =
      maxPrice === "" ||
      Number(course.fee) <= Number(maxPrice);

    const matchesFree =
      !freeOnly || Number(course.fee) === 0;

    return (
      matchesSearch &&
      matchesLevel &&
      matchesPrice &&
      matchesFree
    );
  });

  // Sort courses
  const sortedCourses = [...filteredCourses].sort((a, b) => {
    if (sort === "priceLow") {
      return Number(a.fee) - Number(b.fee);
    }

    if (sort === "priceHigh") {
      return Number(b.fee) - Number(a.fee);
    }

    if (sort === "name") {
      return (a.title || "").localeCompare(b.title || "");
    }

    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  // Clear all filters
  const clearFilters = () => {
    setSearch("");
    setLevel("All");
    setMaxPrice("");
    setFreeOnly(false);
    setSort("newest");
  };

  // Add course to cart
  const addToCart = (course) => {
    if (!user) {
      toast.info("Please log in to add a course to your cart.");
      navigate("/login");
      return;
    }

    dispatch({
      type: "addToCart",
      payload: course,
    });
  };

  // Navigate to course details
  const viewCourse = (course) => {
    navigate("/courseDetail", {
      state: course,
    });
  };

  // Common input styling
  const inputClass =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600";

  return (
    <main className="min-h-screen bg-[#f3f5f8] py-8 md:py-10">
      <section className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">

       
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-sm text-slate-500"
        >
          <Link
            to="/"
            className="transition hover:text-blue-700"
          >
            Home
          </Link>

          <span>/</span>

          <span className="font-medium text-slate-700">
            Courses
          </span>
        </nav>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#073b78] md:text-4xl">
            Explore our courses
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 md:text-base">
            Learn with structured lessons and guidance from
            experienced instructors.
          </p>
        </div>

        {/* Main layout */}
        <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)]">

       
          <aside className="rounded-md border border-slate-200 bg-white p-5 lg:sticky lg:top-24">

            <div className="mb-6 border-t border-slate-200 pt-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Course Filters
              </h2>
            </div>

            <div className="space-y-6">

             
              <div>
                <label
                  htmlFor="course-search"
                  className="mb-2 block font-medium text-slate-800"
                >
                  Search courses
                </label>

                <input
                  id="course-search"
                  type="search"
                  placeholder="Search by course name"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={inputClass}
                />
              </div>

         
              <div>
                <label
                  htmlFor="course-level"
                  className="mb-2 block font-medium text-slate-800"
                >
                  Course level
                </label>

                <select
                  id="course-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className={inputClass}
                >
                  <option value="All">All levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              
              <div>
                <label
                  htmlFor="max-price"
                  className="mb-2 block font-medium text-slate-800"
                >
                  Maximum price (Rs.)
                </label>

                <input
                  id="max-price"
                  type="number"
                  min="0"
                  placeholder="e.g. 15000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className={inputClass}
                />
              </div>

         
              <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={freeOnly}
                  onChange={(e) => setFreeOnly(e.target.checked)}
                  className="h-4 w-4 cursor-pointer accent-[#073b78]"
                />

                <span>Free courses only</span>
              </label>

            
              <button
                type="button"
                onClick={clearFilters}
                className="w-full rounded-md border border-[#073b78] px-4 py-3 font-semibold text-[#073b78] transition hover:bg-[#073b78] hover:text-white"
              >
                Clear filters
              </button>
            </div>
          </aside>

        
          <div className="min-w-0">

            
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

              <p
                aria-live="polite"
                className="text-sm text-slate-500 md:text-base"
              >
                {loading
                  ? "Loading courses..."
                  : error
                    ? "Courses unavailable"
                    : `${sortedCourses.length} ${
                        sortedCourses.length === 1
                          ? "course"
                          : "courses"
                      }`}
              </p>

              <select
                aria-label="Sort courses"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full cursor-pointer rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-600 sm:w-52"
              >
                <option value="newest">Newest first</option>
                <option value="priceLow">Price: low to high</option>
                <option value="priceHigh">Price: high to low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>

           
            {error && (
              <div
                role="alert"
                className="mb-6 rounded-md border border-red-200 bg-red-50 p-5 text-sm text-red-700"
              >
                {error}. Please try again shortly.
              </div>
            )}

      
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">

              
              {loading &&
                Array.from({ length: 8 }, (_, index) => (
                  <CourseSkeleton key={index} />
                ))}

           
              {!loading &&
                !error &&
                sortedCourses.map((course) => (
                  <article
                    key={course._id}
                    className="group flex h-full flex-col overflow-hidden rounded-md border border-slate-300 bg-white transition-shadow duration-200 hover:border-blue-300 hover:shadow-md"
                  >

          
                    <button
                      type="button"
                      onClick={() => viewCourse(course)}
                      aria-label={`View ${course.title}`}
                      className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100"
                    >
                      <img
                        src={cloudinaryImage(course.thumbnail, 600)}
                        alt={course.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />

              
                      {Number(course.fee) === 0 && (
                        <span className="absolute left-3 top-3 rounded bg-[#073b78] px-3 py-1 text-xs font-semibold text-white">
                          Free
                        </span>
                      )}
                    </button>

                    
                    <div className="flex flex-1 flex-col p-4">

                   
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
                        <span>{course.level}</span>

                        <span>{course.duration}</span>
                      </div>

                     
                      <button
                        type="button"
                        onClick={() => viewCourse(course)}
                        className="mb-3 text-left"
                      >
                        <h2 className="line-clamp-2 min-h-12 text-base font-semibold leading-6 text-slate-900 transition hover:text-[#073b78]">
                          {course.title}
                        </h2>
                      </button>

                     
                      <p className="mb-5 text-xl font-bold text-[#073b78]">
                        {Number(course.fee) === 0
                          ? "Free"
                          : `Rs. ${Number(course.fee).toLocaleString()}`}
                      </p>

                   
                      <div className="mt-auto grid grid-cols-2 gap-2">

                        <button
                          type="button"
                          onClick={() => addToCart(course)}
                          className="flex items-center justify-center gap-2 rounded-md bg-[#073b78] px-2 py-3 text-xs font-semibold text-white transition hover:bg-[#052b59]"
                        >
                          <BsFillCartFill />

                          Add to cart
                        </button>

                        <button
                          type="button"
                          onClick={() => viewCourse(course)}
                          className="flex items-center justify-center gap-2 rounded-md border border-[#073b78] px-2 py-3 text-xs font-semibold text-[#073b78] transition hover:bg-blue-50"
                        >
                          Details

                          <FaArrowRightLong />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
            </div>

            {!loading &&
              !error &&
              sortedCourses.length === 0 && (
                <div className="rounded-md border border-slate-200 bg-white px-6 py-16 text-center">

                  <h3 className="text-xl font-semibold text-slate-900">
                    No courses found
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Try changing your search or adjusting your filters.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 rounded-md bg-[#073b78] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#052b59]"
                  >
                    Clear filters
                  </button>
                </div>
              )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default Courses;