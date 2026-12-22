
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiClock,
  FiBarChart,
  FiBookOpen,
} from "react-icons/fi";

import cloudinaryImage from "../utils/cloudinaryImage";
import { fetchPublicData } from "../utils/publicApiCache";
import { CardSkeleton } from "../components/Skeleton";

const API = import.meta.env.VITE_API_URL;

const HomeHeroSection3 = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const navigate = useNavigate();

  // Fetch homepage courses
  useEffect(() => {
    let active = true;

    const getCourses = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await fetchPublicData(
          `${API}/api/v1/course/getAllCourses`
        );

        if (!Array.isArray(data)) {
          throw new Error("Invalid course data");
        }

        if (active) {
          const latestCourses = [...data].sort(
            (a, b) =>
              new Date(b.createdAt) - new Date(a.createdAt)
          );

          setCourses(latestCourses.slice(0, 4));
        }
      } catch {
        if (active) {
          setError("Unable to load courses right now.");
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
  }, [retryCount]);

  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section heading */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-blue-600">
              Explore our programs
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-[#0F2947] sm:text-4xl">
              Find your next skill
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Explore our latest courses and take the next step
              towards your career in technology.
            </p>
          </div>

          <Link
            to="/courses"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-800"
          >
            View all courses
            <FiArrowRight size={18} />
          </Link>
        </div>

        {/* Error state */}
        {!loading && error && (
          <div
            role="alert"
            className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center"
          >
            <p className="font-medium text-slate-700">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Try again
            </button>
          </div>
        )}

        {/* Course cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {loading &&
            Array.from({ length: 4 }, (_, index) => (
              <CardSkeleton key={index} imageClassName="aspect-video" />
            ))}

          {!loading &&
            !error &&
            courses.map((course) => (
              <article
                key={course._id}
                className={`flex h-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-white transition-colors duration-200 hover:border-[var(--color-primary)] ${courses.indexOf(course) === 0 ? "float-card float-card-delay" : ""}`}
              >

                {/* Course thumbnail */}
                <div className="aspect-video overflow-hidden bg-slate-100">
                  {course.thumbnail ? (
                    <img
                      src={cloudinaryImage(
                        course.thumbnail,
                        600
                      )}
                      alt={course.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-slate-400">
                      <FiBookOpen size={36} />
                    </div>
                  )}
                </div>

                {/* Course information */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    {course.level && (
                      <span className="flex items-center gap-1">
                        <FiBarChart className="text-blue-600" />
                        {course.level}
                      </span>
                    )}

                    {course.duration && (
                      <span className="flex items-center gap-1">
                        <FiClock className="text-blue-600" />
                        {course.duration}
                      </span>
                    )}
                  </div>

                  <h3 className="mb-4 text-lg font-semibold leading-snug text-slate-900">
                    {course.title}
                  </h3>

                  <div className="mt-auto">
                    <p className="text-lg font-bold text-[#0F2947]">
                      {course.fee == null
                        ? "Contact for pricing"
                        : Number(course.fee) === 0
                          ? "Free"
                          : `Rs. ${Number(course.fee).toLocaleString()}`}
                    </p>

                    <div className="mt-4 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() =>
                          navigate("/courseDetail", {
                            state: course,
                          })
                        }
                        className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-blue-600 transition-colors hover:border-blue-600 hover:bg-blue-50"
                      >
                        View details
                        <FiArrowRight size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
        </div>

        {/* Empty state */}
        {!loading && !error && courses.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
            <FiBookOpen
              size={35}
              className="mx-auto mb-4 text-slate-400"
            />

            <p className="font-medium text-slate-700">
              No courses are available right now.
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Please check back for upcoming courses.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default HomeHeroSection3;
