import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CartContext } from "../context/AddToCart";
import { toast } from "react-toastify";

const API = import.meta.env.VITE_API_URL;

const SuccessPage = () => {
  const [searchParams] = useSearchParams();
  const { dispatch } = useContext(CartContext);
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
        if (!decodedData.transaction_uuid)
          throw new Error("Invalid payment response");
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
        if (!response.ok)
          throw new Error(result.message || "Payment could not be verified");
        setOrder(result.data);
        if (result.data?.paymentStatus === "COMPLETE") {
          dispatch({ type: "clear" });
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
  }, [rawData, dispatch]);

  if (loading)
    return <div className="text-center mt-20 text-xl">Verifying payment…</div>;
  if (!paymentData || !order) {
    return (
      <div className="text-center mt-20 text-2xl font-semibold">
        Payment could not be verified
      </div>
    );
  }

  return (
    <div className="w-[500px] min-h-[300px] p-8 m-auto shadow rounded-xl space-y-6 mb-9 mt-8 bg-white">
      <h1
        className={`text-3xl font-bold text-center mt-10 ${order.paymentStatus === "COMPLETE" ? "text-green-700" : "text-amber-700"}`}
      >
        {order.paymentStatus === "COMPLETE"
          ? "Payment is Successful"
          : "Payment is Processing"}
      </h1>
      <div className="flex flex-col justify-center items-center text-center space-y-4">
        <h2 className="text-2xl">Total Amount: Rs {order.totalAmount}</h2>
        <h2 className="text-xl break-all">
          Transaction Code:{" "}
          {paymentData.transaction_code || order.providerReference}
        </h2>
        <button
          onClick={() => navigate("/courses")}
          className="border px-20 py-2 mt-4 bg-amber-400 text-white text-xl rounded-lg hover:bg-amber-500 cursor-pointer"
        >
          Back To Course
        </button>
      </div>
    </div>
  );
};

export default SuccessPage;
