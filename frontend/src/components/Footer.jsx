import { Link } from "react-router-dom";
import { FaFacebook, FaInstagram, FaLinkedin, FaPhone, FaYoutube } from "react-icons/fa";
import { MdEmail, MdLocationOn } from "react-icons/md";

const Footer = () => (
  <footer className="bg-[var(--color-primary-hover)] text-slate-200">
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
      <div><h2 className="text-2xl font-bold text-white">SoftTraining</h2><p className="mt-4 text-sm leading-7 text-blue-100">Empowering careers through practical technology education and instructor guidance.</p></div>
      <div><h2 className="font-semibold text-white">Explore</h2><nav className="mt-4 flex flex-col gap-3 text-sm"><Link to="/courses" className="hover:text-white">Courses</Link><Link to="/aboutus" className="hover:text-white">About us</Link><Link to="/blogs" className="hover:text-white">Blogs</Link><Link to="/job" className="hover:text-white">Career opportunities</Link></nav></div>
      <div><h2 className="font-semibold text-white">Get in touch</h2><div className="mt-4 space-y-3 text-sm"><p className="flex items-center gap-3"><FaPhone />9807123818</p><p className="flex items-center gap-3 break-all"><MdEmail />sakshamcode12@gmail.com</p><p className="flex items-center gap-3"><MdLocationOn />Narephat, Kathmandu</p></div></div>
      <div><h2 className="font-semibold text-white">Follow us</h2><div className="mt-4 flex gap-4 text-xl"><a href="https://facebook.com" aria-label="Facebook" target="_blank" rel="noopener noreferrer" className="hover:text-white"><FaFacebook /></a><a href="https://instagram.com" aria-label="Instagram" target="_blank" rel="noopener noreferrer" className="hover:text-white"><FaInstagram /></a><a href="https://www.linkedin.com/in/saksham-khadka-9981a4328/" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer" className="hover:text-white"><FaLinkedin /></a><a href="https://youtube.com" aria-label="YouTube" target="_blank" rel="noopener noreferrer" className="hover:text-white"><FaYoutube /></a></div></div>
    </div>
    <div className="border-t border-white/15 px-5 py-5 text-center text-xs text-blue-100">© {new Date().getFullYear()} SoftTraining. All rights reserved.</div>
  </footer>
);

export default Footer;
