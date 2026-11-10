import API from "./api";
let paymentInProgress = false;

// Load Razorpay checkout script
const loadRazorpay = () => {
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

export const startRazorpayPayment = async ({
  shippingAddress,
  user,
  onSuccess,
  onFailure,
}) => {
  if (paymentInProgress) {
    onFailure?.("A payment is already in progress.");
    return;
  }
  try {
    paymentInProgress = true;
    const loaded = await loadRazorpay();

    if (!loaded) {
      throw new Error("Unable to load Razorpay checkout.");
    }

    // Ask backend to calculate amount and create Razorpay order
    const { data } = await API.post("/payments/create-order", {
      shippingAddress,
    });

    const options = {
      key: data.keyId,
      amount: data.amount,
      currency: data.currency,
      name: "SoleSphere",
      description: "Premium Footwear Purchase",
      order_id: data.razorpayOrderId,

      prefill: {
        name: user?.name || "",
        email: user?.email || "",
      },

      theme: {
        color: "#171717",
      },

      handler: async (response) => {
        try {
          const verification = await API.post("/payments/verify", {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          onSuccess?.(verification.data);
        } catch (error) {
          onFailure?.(error.response?.data?.message || "Payment verification failed.");
        } finally {
          paymentInProgress = false;
        }
      },

      modal: {
        ondismiss: () => {
          paymentInProgress = false;
          onFailure?.("Payment window closed. No order confirmation yet.");
        },
      },
    };

    const paymentWindow = new window.Razorpay(options);

    paymentWindow.on("payment.failed", (response) => {
      paymentInProgress = false;
      onFailure?.(
        response.error?.description || "Payment failed. Please try again."
      );
    });

    paymentWindow.open();
  } catch (error) {
    paymentInProgress = false;
    onFailure?.(
      error.response?.data?.message ||
        error.message ||
        "Unable to start payment."
    );
  }
};
