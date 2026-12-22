
import { Link } from "react-router-dom";
import {
  FiArrowUpRight,
  FiPlayCircle,
  FiBookOpen,
  FiCode,
  FiUsers,
} from "react-icons/fi";

import studentImage from "../assets/hero-student.png";

const HomeHeroSection = () => {
  return (
    <section className="overflow-hidden bg-[#F4F7F9]">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 pt-10 sm:px-8 lg:min-h-[630px] lg:grid-cols-2 lg:gap-8 lg:pt-6">

        {/* Left hero content */}
        <div className="relative z-20 pb-8 lg:pb-16">

          {/* Main heading */}
          <h1 className="max-w-[610px] text-[38px] font-bold leading-[1.18] tracking-tight text-slate-900 sm:text-[48px] lg:text-[52px] xl:text-[58px]">
            Education is the key to{" "}
            <span className="text-[#24658B]">
              Building Your Future.
            </span>
          </h1>

          {/* Description */}
          <p className="mt-5 max-w-[500px] text-base leading-7 text-slate-600 sm:text-lg">
            Develop practical IT skills through flexible
            learning, real-world projects and guidance
            from experienced instructors. Learn at your
            own pace and build a better future.
          </p>

          {/* Action buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-5 sm:gap-8">

            <Link
              to="/courses"
              className="inline-flex items-center justify-center rounded-lg bg-[#174D70] px-7 py-3.5 text-base font-medium text-white transition-colors duration-200 hover:bg-[#103A56]"
            >
              Explore Courses
            </Link>

            <Link
              to="/aboutus"
              className="inline-flex items-center gap-2 text-base font-medium text-[#174D70] transition-colors duration-200 hover:text-blue-700"
            >
              <FiPlayCircle size={22} />
              Learn More
            </Link>

          </div>

          {/* Learner reviews */}
          <div className="mt-10 flex items-center gap-4 sm:mt-12">

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#DEEBF2] text-[#174D70]">
              <FiUsers size={25} />
            </div>

            <div>
              <p className="text-sm font-semibold text-[#174D70]">
                Learner Experiences
              </p>

              <p className="mt-1 text-sm text-slate-600">
                6 reviews from our students
              </p>
            </div>

          </div>
        </div>

        {/* Right hero image */}
        <div className="relative mx-auto flex h-[400px] w-full max-w-[560px] self-end sm:h-[500px] lg:h-[590px]">

          {/* Single background behind student */}
          <div
            aria-hidden="true"
            className="absolute bottom-[15%] left-1/2 h-[72%] w-[78%] -translate-x-1/2 rounded-t-full rounded-b-[30%] bg-[#174D70]"
          ></div>

          {/* Existing student image */}
          <img
            src={studentImage}
            alt="IT student holding books and a laptop"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="absolute bottom-0 left-0 z-10 h-full w-full object-contain object-bottom"
          />

          {/* Floating course information */}
          <Link
            to="/courses"
            className="absolute right-0 top-[37%] z-20 flex items-center gap-3 rounded-lg border border-slate-100 bg-white px-3 py-3 shadow-md transition-colors duration-200 hover:bg-blue-50 sm:px-4"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#174D70] text-white">
              <FiArrowUpRight size={19} />
            </div>

            <div>
              <h2 className="text-lg font-bold leading-tight text-[#174D70]">
                6 Courses
              </h2>

              <p className="mt-1 text-[11px] text-slate-600 sm:text-xs">
                Professional IT training
              </p>
            </div>
          </Link>

          {/* Floating practical learning information */}
          <div className="absolute left-0 top-[56%] z-20 w-[165px] rounded-lg border border-slate-100 bg-white p-3 shadow-md sm:w-[205px] sm:p-4">

            <div className="flex items-center gap-2.5">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#E5EFF5] text-[#174D70]">
                <FiCode size={20} />
              </div>

              <div>
                <h2 className="text-xs font-semibold text-[#174D70] sm:text-sm">
                  Practical Learning
                </h2>

                <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                  Build real projects
                </p>
              </div>

            </div>

            <Link
              to="/courses"
              className="mt-3 flex items-center justify-center gap-2 rounded-md bg-[#174D70] px-3 py-2 text-xs font-medium text-white transition-colors duration-200 hover:bg-[#103A56]"
            >
              <FiBookOpen size={13} />
              Start Learning
            </Link>

          </div>

        </div>
      </div>
    </section>
  );
};

export default HomeHeroSection;
