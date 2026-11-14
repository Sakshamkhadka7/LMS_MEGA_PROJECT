import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

const Payment = () => {
  const { state } = useLocation();
  const order = state?.orderData;
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!order?._id) {
      setLoading(false);
      return;
    }

    const preparePayment = async () => {
      try {
        const response = await fetch(
          `${API}/api/v1/order/regenerateTransaction/${order._id}`,
          { method: "PUT", credentials: "include", headers: { "X-LMS-Portal": "public" } },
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

  if (!order) {
    return <div className="text-center mt-20 text-2xl font-semibold">No Orders Found</div>;
  }
  if (loading) {
    return <div className="min-h-screen flex justify-center items-center">Preparing payment…</div>;
  }
  if (error || !payment) {
    return <div className="text-center mt-20 text-xl text-red-600">{error || "Payment is unavailable"}</div>;
  }

  return (
    <div className="p-10">
      <form className="space-y-3 p-6 shadow-xl rounded-xl" action={payment.action} method="POST">
        {Object.entries(payment)
          .filter(([name]) => name !== "action")
          .map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
        <div className="flex flex-col justify-center items-center space-y-10">
          <h1 className="text-4xl text-center font-bold">Total Amount To Pay Rs : {payment.total_amount}</h1>
          <input className="bg-orange-500 text-2xl p-4 text-white text-center m-auto rounded-2xl px-35 py-5 hover:bg-orange-600 cursor-pointer" value="Submit" type="submit" />
        </div>
      </form>
    </div>
  );
};

export default Payment;
