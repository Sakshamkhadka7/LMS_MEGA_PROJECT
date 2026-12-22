import React, { useContext, useState, useEffect } from "react";

import { CartContext } from "../context/AddToCart";
import { UserContext } from "../context/UserProvider";

import { useNavigate } from "react-router-dom";

import { MdDelete } from "react-icons/md";

import { toast } from "react-toastify";

import Skeleton from "../components/Skeleton";

// const API = "http://localhost:3001";
const API = import.meta.env.VITE_API_URL;


const Cart = () => {
  const { state, dispatch } = useContext(CartContext);

  const { user, loading: userLoading } = useContext(UserContext);

  const navigate = useNavigate();

  const { cartItems } = state;

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userLoading && !user) {
      toast.warning("Please login first");

      navigate("/login");
    }
  }, [user, userLoading, navigate]);

  const subTotal = cartItems.reduce((acc, item) => acc + Number(item.fee), 0);

  const shipping = subTotal > 0 ? 100 : 0;

  const total = subTotal + shipping;

  const getMyPendingOrder = async () => {
    try {
      const res = await fetch(`${API}/api/v1/order/myPendingOrder`, {
        method: "GET",
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        return data?.data;
      }

      return null;
    } catch (error) {
      console.log("Pending order error:", error);

      return null;
    }
  };

  const createOrder = async () => {
    if (loading) return;
    if (!user) {
      toast.warning("Please login first");

      navigate("/login");

      return;
    }

    if (cartItems.length === 0) {
      toast.error("Your cart is empty");

      return;
    }

    setLoading(true);

    try {
      const existingOrder = await getMyPendingOrder();

      if (existingOrder) {
        toast.info("Resuming your pending payment");
        navigate("/payment", {
          state: {
            total,
            orderData: existingOrder,
          },
        });

        return;
      }

      const res = await fetch(`${API}/api/v1/order/createOrder`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        credentials: "include",

        body: JSON.stringify({
          course: cartItems.map((item) => ({
            coursesId: item._id,
            quantity: 1,
          })),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Order created successfully");

        navigate("/payment", {
          state: {
            total,
            orderData: data.data,
          },
        });
      } else {
        toast.error(data.message || "Order failed");
      }
    } catch (error) {
      console.log(error);

      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="grid min-h-[60vh] gap-6 bg-[var(--color-background)] p-5 md:grid-cols-[1fr_24rem]" aria-label="Loading cart"><div className="space-y-4">{[1, 2].map((item) => <Skeleton key={item} className="h-40" rounded="rounded-xl" />)}</div><Skeleton className="h-72" rounded="rounded-xl" /></div>
    );
  }

  return (
    <div
      className="flex flex-col md:flex-row justify-between gap-6 bg-[var(--color-background)] p-4 sm:p-8"
    >
      
      <div className="flex flex-col space-y-4 w-full">
        {cartItems.length > 0 ? (
          cartItems.map((item) => (
            <div
              key={item._id}
              className="rounded-xl border border-[var(--color-border)] bg-white p-5 transition-colors hover:border-[var(--color-primary)]"
            >
              <h1 className="text-xl font-semibold">{item.title}</h1>

              <p className="text-gray-600">Duration: {item.duration}</p>

              <div className="flex justify-between mt-2">
                <span className="text-red-500 font-semibold">
                  Deadline: {item.enrollmentDeadline}
                </span>

                <span className="text-blue-600 font-semibold">
                  Rs {item.fee}
                </span>
              </div>

              <div className="flex justify-between items-center mt-3">
                <p className="text-gray-500 text-sm">{item.prerequisities}</p>

                <div>
                  <MdDelete
                    size={22}
                    onClick={() =>
                      dispatch({
                        type: "delete",
                        payload: item,
                      })
                    }
                    className="text-red-600 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div
            className="text-gray-500 text-center mt-10"
          >
            Your cart is empty
          </div>
        )}
      </div>

      <div
        className="w-full md:w-96 bg-white p-6 rounded-xl border border-[var(--color-border)] h-fit"
      >
        <h1 className="text-xl font-bold mb-4">Order Summary</h1>

        <div className="flex justify-between mb-2">
          <span>Subtotal</span>
          <span>Rs {subTotal}</span>
        </div>

        <div className="flex justify-between mb-2">
          <span>Shipping</span>
          <span>Rs {shipping}</span>
        </div>

        <div className="flex justify-between font-bold text-lg mt-3">
          <span>Total</span>

          <span className="text-[var(--color-primary)]">Rs {total}</span>
        </div>

        <button
          onClick={createOrder}
          disabled={loading}
          className={`w-full mt-6 py-3 rounded-xl text-white font-semibold transition ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)]"
          }`}
        >
          {loading ? "Processing..." : "Proceed to Checkout"}
        </button>
      </div>
    </div>
  );
};

export default Cart;
