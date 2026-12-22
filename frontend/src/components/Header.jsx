
import { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  FiShoppingCart,
  FiMenu,
  FiX,
  FiUser,
  FiChevronDown,
  FiLogOut,
} from "react-icons/fi";
import { FaGraduationCap } from "react-icons/fa";
import { toast } from "react-toastify";

import { UserContext } from "../context/UserProvider";
import { CartContext } from "../context/AddToCart";
import cloudinaryImage from "../utils/cloudinaryImage";

const API = import.meta.env.VITE_API_URL;

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Courses", path: "/courses" },
  { name: "About us", path: "/aboutus" },
  { name: "Blogs", path: "/blogs" },
  { name: "Jobs", path: "/job" },
  { name: "Contact", path: "/contact" },
];

const Header = () => {
  const [menu, setMenu] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const { user, setUser } = useContext(UserContext);
  const { dispatch } = useContext(CartContext);

  const navigate = useNavigate();
  const profileRef = useRef(null);

  const closeMenu = () => {
    setMenu(false);
    setProfileOpen(false);
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenu(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const logOut = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      const response = await fetch(
        `${API}/api/v1/student/logout`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to log out");
      }

      setUser(null);
      dispatch({ type: "clear" });

      closeMenu();

      toast.success("Logged out successfully");
      navigate("/login");
    } catch {
      toast.error("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="relative z-50 bg-[#F4F7F9]">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-5 px-5 sm:px-8"
      >

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2"
        >
          <FaGraduationCap
            size={32}
            className="text-[#174D70]"
          />

          <span className="text-xl font-bold tracking-tight text-slate-900">
            IT Institution
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              onClick={closeMenu}
              className={({ isActive }) =>
                `whitespace-nowrap border-b-2 py-1 text-sm
                transition-colors duration-200 ${
                  isActive
                    ? "border-[#174D70] font-semibold text-slate-900"
                    : "border-transparent font-medium text-slate-600 hover:text-[#174D70]"
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </div>

        {/* Desktop right section */}
        <div className="hidden shrink-0 items-center gap-5 lg:flex">

          <Link
            to="/cart"
            onClick={closeMenu}
            aria-label="Shopping cart"
            className="text-[#174D70] transition-colors hover:text-blue-600"
          >
            <FiShoppingCart size={22} />
          </Link>

          {!user ? (
            <Link
              to="/login"
              className="rounded-lg border border-[#174D70] px-5 py-2.5 text-sm font-medium text-[#174D70] transition-colors duration-200 hover:bg-[#174D70] hover:text-white"
            >
              Sign in
            </Link>
          ) : (
            <div ref={profileRef} className="relative">

              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-label="Profile options"
                aria-expanded={profileOpen}
                className="flex items-center gap-2"
              >
                {user.avatar ? (
                  <img
                    src={cloudinaryImage(user.avatar, 96)}
                    alt="Profile"
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-[#174D70]">
                    <FiUser size={22} />
                  </div>
                )}

                <FiChevronDown
                  size={16}
                  className="text-slate-600"
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-3 w-52 rounded-lg border border-slate-200 bg-white p-2 shadow-md">

                  <div className="border-b border-slate-100 px-3 py-3">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {user.fullName || user.name || "My account"}
                    </p>
                  </div>

                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-md px-3 py-3 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <FiUser size={17} />
                    My Profile
                  </Link>

                  <button
                    type="button"
                    onClick={logOut}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <FiLogOut size={17} />
                    {loggingOut ? "Signing out..." : "Sign out"}
                  </button>

                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile buttons */}
        <div className="flex items-center gap-3 lg:hidden">

          <Link
            to="/cart"
            onClick={closeMenu}
            aria-label="Shopping cart"
            className="p-2 text-[#174D70]"
          >
            <FiShoppingCart size={22} />
          </Link>

          <button
            type="button"
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            aria-controls="mobile-menu"
            onClick={() => setMenu(!menu)}
            className="p-2 text-[#174D70]"
          >
            {menu ? <FiX size={26} /> : <FiMenu size={26} />}
          </button>

        </div>
      </nav>

      {/* Mobile navigation */}
      {menu && (
        <div
          id="mobile-menu"
          className="absolute left-0 top-full w-full border-t border-slate-200 bg-[#F4F7F9] px-5 py-5 shadow-sm lg:hidden"
        >
          <div className="max-h-[75vh] space-y-1 overflow-y-auto">

            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `block rounded-md px-4 py-3 text-sm ${
                    isActive
                      ? "bg-blue-100 font-semibold text-[#174D70]"
                      : "text-slate-700"
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}

            <div className="mt-4 border-t border-slate-200 pt-4">

              {user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-[#174D70]"
                  >
                    <FiUser size={18} />
                    My Profile
                  </Link>

                  <button
                    type="button"
                    onClick={logOut}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 disabled:opacity-50"
                  >
                    <FiLogOut size={18} />
                    {loggingOut ? "Signing out..." : "Sign out"}
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">

                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="rounded-lg border border-[#174D70] py-3 text-center text-sm font-medium text-[#174D70]"
                  >
                    Sign in
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="rounded-lg bg-[#174D70] py-3 text-center text-sm font-medium text-white"
                  >
                    Register
                  </Link>

                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
