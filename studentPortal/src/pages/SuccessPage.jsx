import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaArrowRight, FaCheckCircle } from "react-icons/fa";
import { toast } from "react-toastify";

const API = import.meta.env.VITE_API_URL;
const LoadingScreen = React.lazy(() => import("../components/Loading"));

const SuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const rawData = searchParams.get("data");
  const [paymentData, setPaymentData] = useState(null);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyPayment = async () => {
      if (!rawData) {
        setLoading(false);
        return;
      }

      try {
        const decodedData = JSON.parse(atob(rawData));
        if (!decodedData.transaction_uuid) throw new Error("Invalid payment response");
        setPaymentData(decodedData);
        const response = await fetch(
          `${API}/api/v1/order/updateOrder/${encodeURIComponent(decodedData.transaction_uuid)}`,
          {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ data: rawData }),
          },
        );
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Payment could not be verified");
        setOrder(result.data);
        if (result.data?.paymentStatus === "COMPLETE") {
          toast.success("Payment verified successfully");
        } else {
          toast.info("Payment is still being processed");
        }
      } catch (error) {
        toast.error(error.message || "Payment could not be verified");
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [rawData]);

  if (loading) {
    return <React.Suspense fallback={<div>Verifying payment…</div>}><LoadingScreen /></React.Suspense>;
  }
  if (!paymentData || !order) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-100 p-6">
        <div className="bg-white shadow-xl rounded-3xl p-10 text-center max-w-md">
          <h1 className="text-3xl font-bold text-red-600">Payment Could Not Be Verified</h1>
          <p className="text-gray-500 mt-4">Check your order status before trying again.</p>
          <button onClick={() => navigate("/access/order")} className="mt-6 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl">
            Back To Orders
          </button>
        </div>
      </div>
    );
  }

  const isComplete = order.paymentStatus === "COMPLETE";
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white flex justify-center items-center p-6">
      <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className={`${isComplete ? "bg-green-600" : "bg-amber-600"} text-white p-10 text-center`}>
          <div className="flex justify-center mb-5">{isComplete && <FaCheckCircle size={90} />}</div>
          <h1 className="text-4xl font-bold">{isComplete ? "Payment Successful" : "Payment Processing"}</h1>
          <p className="mt-3 text-white/90 text-lg">
            {isComplete ? "Your course payment has been verified." : "eSewa has not confirmed the payment yet."}
          </p>
        </div>
        <div className="p-8 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-50 rounded-2xl p-5 border">
              <h2 className="text-gray-500 text-sm mb-2">Transaction Code</h2>
              <p className="text-lg font-semibold break-all">{paymentData.transaction_code || order.providerReference || "Pending"}</p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-5 border">
              <h2 className="text-gray-500 text-sm mb-2">Payment Status</h2>
              <p className="text-lg font-semibold">{order.paymentStatus}</p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-5 border">
              <h2 className="text-gray-500 text-sm mb-2">Total</h2>
              <p className="text-2xl font-bold">Rs. {order.totalAmount}</p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-5 border">
              <h2 className="text-gray-500 text-sm mb-2">Transaction UUID</h2>
              <p className="text-sm font-medium break-all">{order.transactionUuid}</p>
            </div>
          </div>
          <button onClick={() => navigate("/access/order")} className="w-full flex items-center justify-center gap-3 bg-green-600 hover:bg-green-700 transition text-white text-lg font-semibold py-4 rounded-2xl shadow-lg">
            Go To My Orders <FaArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuccessPage;
