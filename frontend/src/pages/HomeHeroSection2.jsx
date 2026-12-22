
import {
  FiBookOpen,
  FiCode,
  FiUsers,
  FiBriefcase,
  FiArrowRight,
} from "react-icons/fi";
import { Link } from "react-router-dom";

const benefits = [
  {
    icon: FiBookOpen,
    title: "Practical learning",
    description:
      "Learn relevant technologies and practical concepts that help you prepare for today's IT industry.",
  },
  {
    icon: FiCode,
    title: "Real-world projects",
    description:
      "Apply your knowledge through practical projects and develop a portfolio that demonstrates your skills.",
  },
  {
    icon: FiUsers,
    title: "Instructor guidance",
    description:
      "Learn with guidance from instructors who help you understand concepts and overcome learning challenges.",
  },
  {
    icon: FiBriefcase,
    title: "Career preparation",
    description:
      "Develop technical knowledge, practical experience and the confidence to pursue career opportunities.",
  },
];

const HomeHeroSection2 = () => {
  return (
    <section className="border-y border-slate-100 bg-slate-50 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section heading */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-blue-600">
            Why choose us
          </p>

          <h2 className="text-3xl font-bold tracking-tight text-[#0F2947] sm:text-4xl">
            More than just a classroom
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
            Our approach combines practical learning, instructor
            guidance and career-focused education to help you
            develop meaningful skills.
          </p>
        </div>

        {/* Benefits */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, index) => (
            <article
              key={benefit.title}
              className={`rounded-xl border border-[var(--color-border)] bg-white p-6 transition-colors duration-200 hover:border-[var(--color-primary)] ${index === 0 ? "float-card" : ""}`}
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--color-accent)] text-[var(--color-primary)]">
                <benefit.icon size={25} />
              </div>

              <h3 className="text-lg font-semibold leading-snug text-slate-900">
                {benefit.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {benefit.description}
              </p>
            </article>
          ))}
        </div>

        {/* Learn more link */}
        <div className="mt-9 text-center">
          <Link
            to="/aboutus"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-800"
          >
            Learn more about us
            <FiArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomeHeroSection2;
