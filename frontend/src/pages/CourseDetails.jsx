import { useState } from "react";
import { FaArrowCircleRight } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import cloudinaryImage from "../utils/cloudinaryImage";

const API = import.meta.env.VITE_API_URL;

const CourseDetails = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [ordering, setOrdering] = useState(false);

  if (!state) {
    return <main className="min-h-[60vh] bg-[var(--color-background)] px-5 py-20 text-center"><h1 className="text-2xl font-semibold">Course not found</h1><button onClick={() => navigate("/courses")} className="mt-5 rounded-lg bg-[var(--color-primary)] px-5 py-3 font-semibold text-white">Browse courses</button></main>;
  }

  const handleEnroll = async () => {
    if (ordering) return;
    try {
      setOrdering(true);
      const res = await fetch(`${API}/api/v1/order/createOrder`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ course: [{ coursesId: state._id, quantity: 1 }] }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Order failed");
      toast.success("Order created successfully");
      navigate("/payment", { state: { orderData: data.data, total: state.fee } });
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally { setOrdering(false); }
  };

  const information = [["Enrollment deadline", state.enrollmentDeadline ? new Date(state.enrollmentDeadline).toLocaleDateString() : "Contact us"], ["Price", `Rs. ${Number(state.fee).toLocaleString()}`], ["Level", state.level], ["Prerequisites", state.prerequisites || "No prerequisites"]];

  return <main className="min-h-screen bg-[var(--color-background)] px-5 py-12 sm:px-8">
    <article className="mx-auto grid max-w-6xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white lg:grid-cols-2">
      <div className="flex flex-col justify-center p-7 sm:p-10">
        <p className="text-sm font-semibold text-[var(--color-primary)]">Course details</p>
        <h1 className="mt-3 text-3xl font-bold text-[var(--color-heading)] lg:text-4xl">{state.title}</h1>
        <p className="mt-4 leading-7 text-slate-600">{state.description}</p>
        <dl className="mt-7 grid gap-4 sm:grid-cols-2">{information.map(([label, value]) => <div key={label} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-4"><dt className="text-sm text-slate-500">{label}</dt><dd className="mt-1 font-semibold text-[var(--color-heading)]">{value}</dd></div>)}</dl>
        {state.syllabus?.length > 0 && <div className="mt-7"><h2 className="text-xl font-semibold">What you will learn</h2><ul className="mt-3 space-y-2 text-sm text-slate-600">{state.syllabus.map((item) => <li key={item}>• {item}</li>)}</ul></div>}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row"><button onClick={handleEnroll} disabled={ordering} className="rounded-lg bg-[var(--color-primary)] px-7 py-3 font-semibold text-white hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60">{ordering ? "Creating order..." : "Enroll now"}</button><button onClick={() => navigate("/demo", { state })} className="flex items-center justify-center gap-2 rounded-lg border border-[var(--color-primary)] px-6 py-3 font-semibold text-[var(--color-primary)] hover:bg-[var(--color-accent)]">Book a demo <FaArrowCircleRight /></button></div>
      </div>
      <div className="flex items-center justify-center bg-[var(--color-accent)] p-6 sm:p-10"><img src={cloudinaryImage(state.thumbnail, 900)} alt={state.title} className="aspect-[4/3] w-full max-w-lg rounded-xl object-cover" fetchPriority="high" decoding="async" /></div>
    </article>
  </main>;
};

export default CourseDetails;
