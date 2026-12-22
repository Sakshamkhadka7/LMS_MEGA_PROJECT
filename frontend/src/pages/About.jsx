
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Target,
  Eye,
  Code2,
  Users,
  Briefcase,
  GraduationCap,
  BookOpen,
  CheckCircle,
  UserRound,
} from "lucide-react";

import cloudinaryImage from "../utils/cloudinaryImage";
import aboutus from "../assets/about-us-hero.png";
import { CardSkeleton } from "../components/Skeleton";

const API = import.meta.env.VITE_API_URL;

// Learning values
const values = [
  {
    icon: Code2,
    title: "Practical learning",
    description:
      "Apply your knowledge through hands-on exercises, assignments and real-world projects.",
  },
  {
    icon: Users,
    title: "Instructor guidance",
    description:
      "Learn with experienced instructors who help you understand concepts and improve your skills.",
  },
  {
    icon: Briefcase,
    title: "Career development",
    description:
      "Develop relevant technical skills and prepare yourself for opportunities in the IT industry.",
  },
  {
    icon: BookOpen,
    title: "Structured education",
    description:
      "Follow organized learning paths designed to help you progress from fundamentals to practical skills.",
  },
];

const benefits = [
  "Industry-focused course curriculum",
  "Hands-on projects and assignments",
  "Guidance from experienced instructors",
  "Structured learning environment",
];

const About = () => {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Fetch instructors
  useEffect(() => {
    const controller = new AbortController();

    const getInstructors = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API}/api/v1/student/getInstructor`,
          {
            method: "GET",
            credentials: "include",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.message || "Failed to fetch instructors"
          );
        }

        if (!Array.isArray(data?.data)) {
          throw new Error("Invalid instructor data");
        }

        if (!controller.signal.aborted) {
          setInstructors(data.data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            error.message || "Unable to load instructors"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    getInstructors();

    return () => {
      controller.abort();
    };
  }, [retryCount]);

  return (
    <main className="min-h-screen bg-white">

      {/* ================= HERO SECTION ================= */}

      <section className="overflow-hidden bg-[#F4F7F9]">
        <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-8 lg:pt-10">

          {/* Main hero layout */}
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,0.45fr)] lg:gap-2">

            {/* Left content */}
            <div className="relative z-10 py-5 lg:pb-16">

              <h1 className="text-[44px] font-medium leading-[1.06] tracking-[-0.045em] text-slate-900 sm:text-[56px] lg:text-[52px] xl:text-[70px]">
                Learn Skills.
                <br />

                Build Your
                <br />

                <span className="text-[#24658B]">
                  Future.
                </span>
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-7 text-slate-600 sm:text-base">
                We believe education should go beyond the
                classroom. Develop practical IT skills,
                build meaningful projects and prepare for
                your future career.
              </p>

              <Link
                to="/courses"
                className="mt-7 inline-flex items-center gap-4 bg-[#24658B] px-6 py-3.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#174D70]"
              >
                Explore Courses
                <ArrowUpRight size={19} />
              </Link>

              <Link
                to="/contact"
                className="mt-4 block w-fit text-sm font-medium text-[#24658B] hover:underline"
              >
                Contact us
              </Link>

            </div>

            {/* Center student image */}
            <div className="relative flex h-[340px] min-w-0 items-end justify-center sm:h-[440px] lg:h-[510px] xl:h-[560px]">

              <img
                src={aboutus}
                alt="Two students holding books and wearing backpacks"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-contain object-bottom"
              />

              <div tabIndex="0" className="float-card absolute bottom-5 left-2 z-10 max-w-[190px] border border-[var(--color-border)] bg-white p-4 shadow-md sm:left-5 lg:bottom-10">
                <GraduationCap size={24} className="mb-2 text-[var(--color-primary)]" />
                <p className="text-sm font-semibold text-[var(--color-heading)]">Instructor guidance</p>
                <p className="mt-1 text-xs leading-5 text-slate-600">Support that turns concepts into practical skills.</p>
              </div>

            </div>

            {/* Right information */}
            <div className="grid grid-cols-2 gap-5 pb-7 lg:flex lg:h-full lg:flex-col lg:justify-between lg:pb-16 lg:pl-4 lg:pt-10">

              <div>
                <BookOpen
                  size={29}
                  className="mb-3 text-[#24658B]"
                />

                <h2 className="text-base font-semibold leading-snug text-slate-900">
                  Industry-focused learning
                </h2>

                <p className="mt-2 text-xs leading-5 text-slate-600">
                  Develop practical knowledge and
                  relevant technology skills.
                </p>
              </div>

              <div>
                <GraduationCap
                  size={32}
                  className="mb-3 text-[#24658B]"
                />

                <p className="text-xs leading-5 text-slate-600">
                  Learn with experienced instructors
                  and grow with confidence.
                </p>
              </div>

            </div>
          </div>

          {/* Bottom asymmetric information panels */}
          <div className="relative z-20 grid items-end md:grid-cols-[1.15fr_1fr_0.85fr]">

            {/* Mission panel */}
            <article className="flex min-h-[195px] flex-col justify-between bg-[#24658B] p-6 text-white sm:p-8">

              <div>
                <Target size={29} />

                <h2 className="mt-5 text-2xl font-semibold">
                  Our Mission
                </h2>

                <p className="mt-2 max-w-xs text-sm leading-6 text-blue-50">
                  Making practical, industry-focused
                  education accessible to aspiring
                  technology professionals.
                </p>
              </div>

              <a
                href="#mission"
                className="mt-5 flex items-center justify-between border-t border-white/30 pt-4 text-sm font-medium hover:underline"
              >
                Discover our mission
                <ArrowUpRight size={20} />
              </a>

            </article>

            {/* Raised instructor panel */}
            <article className="flex min-h-[235px] flex-col justify-between border border-slate-200 bg-white p-6 sm:p-8 md:-mt-10">

              <div>
                <div className="flex items-center justify-between gap-3">

                  <p className="text-sm font-medium text-slate-600">
                    Our Instructors
                  </p>

                  <Users
                    size={25}
                    className="text-[#24658B]"
                  />
                </div>

                <h2 className="mt-5 text-2xl font-semibold leading-tight text-slate-900">
                  Learn from experienced instructors.
                </h2>
              </div>

              <a
                href="#instructors"
                className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-sm font-medium text-[#24658B] hover:underline"
              >
                Meet our team
                <ArrowUpRight size={20} />
              </a>

            </article>

            {/* Vision panel */}
            <article className="flex min-h-[195px] flex-col justify-between bg-[#E1ECF2] p-6 sm:p-8">

              <div>
                <Eye
                  size={29}
                  className="text-[#24658B]"
                />

                <h2 className="mt-5 text-2xl font-semibold text-[#24658B]">
                  Our Vision
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Empowering the next generation
                  of technology professionals.
                </p>
              </div>

              <a
                href="#vision"
                className="mt-5 flex items-center justify-between text-sm font-medium text-[#24658B] hover:underline"
              >
                Explore our vision
                <ArrowUpRight size={20} />
              </a>

            </article>

          </div>
        </div>
      </section>

      {/* ================= INTRODUCTION ================= */}

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">

          {/* Introduction heading */}
          <div>
            <p className="mb-4 text-sm font-semibold text-[#24658B]">
              Who we are
            </p>

            <h2 className="max-w-lg text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Connecting education with{" "}

              <span className="text-[#24658B]">
                real-world skills.
              </span>
            </h2>
          </div>

          {/* Introduction details */}
          <div>
            <p className="leading-8 text-slate-600">
              IT Institution is a learning platform focused
              on helping aspiring technology professionals
              develop practical knowledge and confidence.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              Through structured courses, instructor guidance
              and practical learning experiences, we aim to
              make technology education more meaningful and
              relevant to today's industry.
            </p>

            <ul className="mt-7 space-y-4">
              {benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-3"
                >
                  <CheckCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-[#24658B]"
                  />

                  <span className="text-sm leading-6 text-slate-700">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>

          </div>
        </div>
      </section>

      {/* ================= MISSION AND VISION ================= */}

      <section className="bg-[#F4F7F9] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">

          <div className="mb-10 max-w-2xl">

            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              What drives us
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              Our mission and vision guide the way we
              approach education and student development.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">

            {/* Mission */}
            <article
              id="mission"
              className="scroll-mt-24 border-t-4 border-[#24658B] bg-white p-7 sm:p-10"
            >
              <Target
                size={36}
                className="mb-6 text-[#24658B]"
              />

              <h3 className="text-2xl font-semibold text-slate-900">
                Our mission
              </h3>

              <p className="mt-4 leading-8 text-slate-600">
                To provide practical, industry-focused education
                that helps students develop technical knowledge,
                problem-solving abilities and the confidence
                needed to pursue their career goals.
              </p>
            </article>

            {/* Vision */}
            <article
              id="vision"
              className="scroll-mt-24 border-t-4 border-[#24658B] bg-white p-7 sm:p-10"
            >
              <Eye
                size={36}
                className="mb-6 text-[#24658B]"
              />

              <h3 className="text-2xl font-semibold text-slate-900">
                Our vision
              </h3>

              <p className="mt-4 leading-8 text-slate-600">
                To build a learning community where aspiring
                technology professionals can access meaningful
                education, develop valuable skills and contribute
                to the growing technology industry.
              </p>
            </article>

          </div>
        </div>
      </section>

      {/* ================= LEARNING VALUES ================= */}

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">

          {/* Section heading */}
          <div className="mb-12 flex flex-wrap items-end justify-between gap-5">

            <div className="max-w-2xl">

              <p className="mb-3 text-sm font-semibold text-[#24658B]">
                How we teach
              </p>

              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                Our approach to education
              </h2>

              <p className="mt-4 leading-7 text-slate-600">
                Learning should be practical, engaging
                and focused on meaningful development.
              </p>

            </div>

            <Link
              to="/courses"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#24658B] hover:underline"
            >
              Explore courses
              <ArrowUpRight size={18} />
            </Link>

          </div>

          {/* Learning value cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {values.map((value) => (
              <article
                key={value.title}
                className="border border-slate-200 p-6 transition-colors duration-200 hover:border-[#24658B] hover:bg-[#F4F7F9]"
              >
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-md bg-[#E1ECF2] text-[#24658B]">
                  <value.icon size={25} />
                </div>

                <h3 className="text-lg font-semibold text-slate-900">
                  {value.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {value.description}
                </p>
              </article>
            ))}

          </div>
        </div>
      </section>

      {/* ================= INSTRUCTORS ================= */}

      <section
        id="instructors"
        className="scroll-mt-20 bg-[#F4F7F9] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">

          {/* Section heading */}
          <div className="mb-12 max-w-2xl">

            <p className="mb-3 text-sm font-semibold text-[#24658B]">
              Our team
            </p>

            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Meet our instructors
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              Get to know the people who guide and support
              students throughout their learning journey.
            </p>

          </div>

          {/* Loading state */}
          {loading && (
            <div
              role="status"
              aria-label="Loading instructors"
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {[1, 2, 3].map((item) => (
                <CardSkeleton key={item} imageClassName="aspect-[4/3]" />
              ))}
            </div>
          )}

          {/* Error state */}
          {!loading && error && (
            <div
              role="alert"
              className="border border-slate-200 bg-white p-10 text-center"
            >
              <h3 className="text-lg font-semibold text-slate-900">
                Unable to load instructors
              </h3>

              <p className="mt-3 text-sm text-slate-600">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  setRetryCount((count) => count + 1)
                }
                className="mt-5 bg-[#24658B] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#174D70]"
              >
                Try again
              </button>
            </div>
          )}

          {/* Instructor cards */}
          {!loading && !error && instructors.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {instructors.map((instructor) => (
                <article
                  key={instructor._id}
                  className="flex h-full flex-col overflow-hidden border border-slate-200 bg-white transition-colors duration-200 hover:border-[#24658B]"
                >

                  {/* Instructor image */}
                  <div className="aspect-[4/3] overflow-hidden bg-slate-200">

                    {instructor.avatar ? (
                      <img
                        src={cloudinaryImage(
                          instructor.avatar,
                          600
                        )}
                        alt={
                          instructor.fullName || "Instructor"
                        }
                        loading="lazy"
                        decoding="async"
                        onError={(event) => {
                          event.currentTarget.hidden = true;
                        }}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        <UserRound size={65} />
                      </div>
                    )}

                  </div>

                  {/* Instructor details */}
                  <div className="flex flex-1 flex-col p-6">

                    <h3 className="text-xl font-semibold text-slate-900">
                      {instructor.fullName || "Instructor"}
                    </h3>

                    <p className="mt-2 text-sm font-medium capitalize text-[#24658B]">
                      {instructor.role || "Instructor"}
                    </p>

                    {instructor.qualification && (
                      <div className="mt-5 flex items-start gap-3 border-t border-slate-200 pt-5">

                        <GraduationCap
                          size={22}
                          className="shrink-0 text-[#24658B]"
                        />

                        <div>
                          <p className="text-xs text-slate-500">
                            Qualification
                          </p>

                          <p className="mt-1 break-words text-sm leading-relaxed text-slate-700">
                            {instructor.qualification}
                          </p>
                        </div>

                      </div>
                    )}

                  </div>
                </article>
              ))}

            </div>
          )}

          {/* Empty state */}
          {!loading &&
            !error &&
            instructors.length === 0 && (
              <div className="border border-dashed border-slate-300 bg-white p-12 text-center">

                <Users
                  size={40}
                  className="mx-auto mb-4 text-[#24658B]"
                />

                <h3 className="font-semibold text-slate-800">
                  No instructors available
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Instructor information will be available
                  here soon.
                </p>

              </div>
            )}

        </div>
      </section>

      {/* ================= FINAL CTA ================= */}

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">

          <div className="bg-[#24658B] px-7 py-12 sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-10">

            {/* CTA content */}
            <div className="max-w-2xl">

              <h2 className="text-3xl font-semibold leading-tight text-white sm:text-4xl">
                Your future starts with the right skills.
              </h2>

              <p className="mt-4 leading-7 text-blue-50">
                Explore our courses and take the next step
                towards developing your knowledge,
                skills and confidence.
              </p>

            </div>

            {/* CTA buttons */}
            <div className="mt-7 flex shrink-0 flex-wrap gap-3 lg:mt-0">

              <Link
                to="/courses"
                className="inline-flex items-center justify-center gap-3 bg-white px-6 py-3.5 text-sm font-semibold text-[#24658B] transition-colors duration-200 hover:bg-blue-50"
              >
                Explore courses
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center justify-center border border-white px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/10"
              >
                Contact us
              </Link>

            </div>
          </div>
        </div>
      </section>

    </main>
  );
};

export default About;
