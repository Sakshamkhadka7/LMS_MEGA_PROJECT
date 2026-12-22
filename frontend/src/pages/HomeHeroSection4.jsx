
import { Link } from "react-router-dom";
import {
  FiSearch,
  FiBookOpen,
  FiCode,
  FiAward,
  FiArrowRight,
} from "react-icons/fi";

const steps = [
  {
    number: "01",
    icon: FiSearch,
    title: "Choose your course",
    description:
      "Explore available courses and find a program that matches your interests and career goals.",
  },
  {
    number: "02",
    icon: FiBookOpen,
    title: "Start learning",
    description:
      "Develop your understanding through structured lessons and instructor guidance.",
  },
  {
    number: "03",
    icon: FiCode,
    title: "Practice your skills",
    description:
      "Apply what you learn through assignments, exercises and practical projects.",
  },
  {
    number: "04",
    icon: FiAward,
    title: "Build your future",
    description:
      "Use your knowledge and practical experience to prepare for new opportunities.",
  },
];

const HomeHeroSection4 = () => {
  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section heading */}
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-blue-600">
            Your learning journey
          </p>

          <h2 className="text-3xl font-bold tracking-tight text-[#0F2947] sm:text-4xl">
            From learning to building
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Take your first step towards developing the skills
            you need for your future.
          </p>
        </div>

        {/* Learning steps */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <article
              key={step.number}
              className="relative rounded-xl border border-slate-200 p-6"
            >
              <div className="mb-6 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <step.icon size={24} />
                </div>

                <span className="text-3xl font-bold text-slate-200">
                  {step.number}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-slate-900">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {step.description}
              </p>
            </article>
          ))}
        </div>

        {/* Final call to action */}
        <div className="relative mt-16 overflow-hidden rounded-2xl bg-[#0F2947] px-6 py-10 sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:py-14">

          {/* Static decoration */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10"
          ></div>

          <div className="relative max-w-2xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-blue-300">
              Take the next step
            </p>

            <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl">
              Ready to start your learning journey?
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Explore our courses or connect with our team to find
              the right learning path for your goals.
            </p>
          </div>

          <div className="relative mt-7 flex shrink-0 flex-wrap gap-3 lg:mt-0">
            <Link
              to="/courses"
              className="inline-flex items-center gap-3 rounded-lg bg-white px-6 py-3.5 text-sm font-semibold text-[#0F2947] transition-colors hover:bg-blue-50"
            >
              Explore courses
              <FiArrowRight size={18} />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center rounded-lg border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Contact us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeHeroSection4;
