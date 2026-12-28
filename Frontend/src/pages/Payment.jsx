import { useState,useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../services/Api";

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "instant",
  });
}, []);

  const { addressId, couponCode = "" } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load Razorpay checkout script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");

      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  // Start payment process
  const handlePayment = async () => {
    try {
      setLoading(true);
      setError("");

      if (!addressId) {
        navigate("/checkout");
        return;
      }

      // Load Razorpay script
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load payment gateway. Please try again.");
      }

      // Create Razorpay order through backend
      const response = await api.post("/payments/create-order", {
        addressId,
        couponCode,
      });

      const {
        razorpayOrderId,
        amount,
        currency,
        key,
      } = response.data;

      if (!razorpayOrderId || !amount || !currency || !key) {
        throw new Error("Invalid payment details received from server.");
      }

      // Razorpay checkout configuration
      const options = {
        key,
        amount,
        currency,
        name: "Shopify Store",
        description: "Order Payment",
        order_id: razorpayOrderId,

        handler: async function (paymentResponse) {
          try {
            setLoading(true);
            setError("");

            // Verify payment through backend
            const verificationResponse = await api.post(
              "/payments/verify",
              {
                razorpay_order_id:
                  paymentResponse.razorpay_order_id,

                razorpay_payment_id:
                  paymentResponse.razorpay_payment_id,

                razorpay_signature:
                  paymentResponse.razorpay_signature,
              }
            );

            // Navigate after successful verification
            navigate("/order-success", {
              replace: true,
              state: {
                order: verificationResponse.data.order,
              },
            });
          } catch (error) {
            console.error("Payment verification error:", error);

            setError(
              error.response?.data?.message ||
                "Payment verification failed. If money was deducted, please contact support before trying again."
            );
          } finally {
            setLoading(false);
          }
        },

        prefill: {},

        theme: {
          color: "#7c3aed",
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
            setError("Payment was cancelled. You can try again.");
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      // Handle payment failure
      razorpay.on("payment.failed", function (response) {
        setLoading(false);

        setError(
          response.error?.description ||
            "Payment failed. Please try again."
        );
      });

      razorpay.open();

      // Keep loading true until payment completes or checkout closes.
    } catch (error) {
      console.error("Payment initiation error:", error);

      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to initiate payment. Please try again."
      );

      setLoading(false);
    }
  };

  // Prevent accessing payment without checkout information
  if (!addressId) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
        <h2 className="text-2xl font-semibold text-gray-800">
          No checkout information found
        </h2>

        <p className="mt-2 text-gray-500">
          Please select your delivery address first.
        </p>

        <button
          onClick={() => navigate("/checkout")}
          className="mt-6 rounded-lg bg-violet-600 px-6 py-3 text-white hover:bg-violet-700"
        >
          Back to Checkout
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-3xl">
            🔒
          </div>

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Secure Payment
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Complete your purchase using Razorpay.
          </p>
        </div>

        <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              Payment Method
            </span>

            <span className="font-semibold text-gray-800">
              Razorpay
            </span>
          </div>

          <p className="mt-3 text-sm text-gray-500">
            You can pay using supported UPI, debit cards, credit cards
            and net banking options.
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <button
          onClick={handlePayment}
          disabled={loading}
          className="mt-7 w-full rounded-lg bg-violet-600 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Please wait..." : "Pay Securely"}
        </button>

        <button
          onClick={() => navigate("/checkout")}
          disabled={loading}
          className="mt-3 w-full rounded-lg border border-gray-300 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          Back to Checkout
        </button>

        <p className="mt-6 text-center text-xs text-gray-400">
          🔒 Your payment is processed securely through Razorpay.
        </p>
      </div>
    </div>
  );
}