import React, { Suspense, useEffect, useState } from "react";
import { useLocation, Navigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;
const Loading = React.lazy(() => import("../components/Loading"));

const Payment = () => {
  const { state } = useLocation();
  const order = state?.order;
  const course = state?.course || [];
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!order?._id) {
      return;
    }

    const preparePayment = async () => {
      try {
        const response = await fetch(
          `${API}/api/v1/order/regenerateTransaction/${order._id}`,
          { method: "PUT", credentials: "include", headers: { "X-LMS-Portal": "student" } },
        );
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to start payment");
        setPayment(result.data.payment);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    };

    preparePayment();
  }, [order?._id]);

  if (!order || course.length === 0) return <Navigate to="/access/order" />;
  if (loading) {
    return <Suspense fallback={<div>Loading payment…</div>}><Loading /></Suspense>;
  }
  if (error || !payment) {
    return <div className="min-h-screen flex justify-center items-center text-red-600">{error || "Payment is unavailable"}</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center p-6">
      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl shadow-xl p-6">
          <h2 className="text-xl font-bold mb-4">Selected Courses</h2>
          {course.map((item) => (
            <div key={item._id || item.coursesId?._id} className="flex gap-3 border-b py-3">
              <img src={item.coursesId?.thumbnail} className="w-16 h-16 object-cover rounded" alt="" />
              <div>
                <h3 className="font-semibold">{item.coursesId?.title}</h3>
                <p className="text-sm text-gray-500">Fee: Rs {item.coursesId?.fee} × {item.quantity || 1}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <h2 className="text-2xl font-bold mb-6">Payment Summary</h2>
          <div className="space-y-3 text-gray-600">
            <p>Subtotal: Rs {payment.amount}</p>
            <p>Service Charge: Rs {payment.product_service_charge}</p>
            <p>Delivery: Rs {payment.product_delivery_charge}</p>
          </div>
          <div className="border-t mt-6 pt-4"><h1 className="text-2xl font-bold">Total: Rs {payment.total_amount}</h1></div>
          <form action={payment.action} method="POST" className="mt-6">
            {Object.entries(payment)
              .filter(([name]) => name !== "action")
              .map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
            <button className="w-full mt-6 bg-green-600 hover:bg-green-700 transition text-white py-3 rounded-xl">Pay Now</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Payment;
