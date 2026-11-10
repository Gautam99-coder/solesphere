import { startRazorpayPayment } from "../services/paymentService";
const handleOnlinePayment = async () => {
  await startRazorpayPayment({
    shippingAddress,
    user,

    onSuccess: (result) => {
      console.log("Order confirmed:", result);

      alert("Payment successful!");
    },

    onFailure: (message) => {
      alert(message);
    },
  });
};

<button onClick={handleOnlinePayment}>
  Pay Online with Razorpay
</button>