import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { createOrder, createPaymentOrder, verifyPayment } from "../services/api";

// Loads Razorpay's checkout script once.
function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const emptyForm = { name: "", phone: "", address: "", city: "", pincode: "" };

export default function Payment() {
  const { cart, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [method, setMethod] = useState("COD"); // "COD" | "ONLINE"
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  if (cart.length === 0) {
    return (
      <div className="p-16 text-center">
        <p className="mb-4">Nothing to pay for - your cart is empty.</p>
        <Link to="/products" className="text-green-700 underline">Go to shop</Link>
      </div>
    );
  }

  const validate = () => {
    if (!form.name.trim() || !form.address.trim() || !form.city.trim()) return "Please fill all address fields.";
    if (!/^[6-9]\d{9}$/.test(form.phone)) return "Enter a valid 10-digit mobile number.";
    if (!/^\d{6}$/.test(form.pincode)) return "Enter a valid 6-digit pincode.";
    return "";
  };

  const finish = () => {
    clearCart();
    navigate("/orders");
  };

  const handlePay = async () => {
    const msg = validate();
    if (msg) return setError(msg);
    setError("");
    setLoading(true);

    try {
      // 1. Save the order. NEVER send prices/total from here as the truth -
      //    the backend must recalculate the total from product ids.
      const order = await createOrder({
        items: cart.map((i) => ({ productId: i.id, qty: i.qty })),
        shippingAddress: form,
        paymentMethod: method,
      });

      if (method === "COD") return finish();

      // 2. Online payment (Razorpay)
      const ok = await loadRazorpay();
      if (!ok) throw new Error("Could not load Razorpay. Check your internet.");

      const pay = await createPaymentOrder(order.id); // -> { razorpayOrderId, amount, currency }

      const rzp = new window.Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: pay.amount,
        currency: pay.currency || "INR",
        name: "AbhiMart",
        order_id: pay.razorpayOrderId,
        prefill: { name: form.name, contact: form.phone },
        handler: async (response) => {
          try {
            await verifyPayment({ orderId: order.id, ...response });
            finish();
          } catch (e) {
            setError(e.message);
            setLoading(false);
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      });
      rzp.open();
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  const input = "border rounded-lg px-3 py-2 w-full";

  return (
    <section className="px-5 md:px-20 py-10 grid md:grid-cols-2 gap-10">
      <div>
        <h2 className="text-2xl font-bold mb-4">Delivery Address</h2>
        <div className="grid gap-3">
          <input className={input} name="name" placeholder="Full name" value={form.name} onChange={onChange} />
          <input className={input} name="phone" placeholder="Mobile number" maxLength={10} value={form.phone} onChange={onChange} />
          <textarea className={input} name="address" placeholder="Address" value={form.address} onChange={onChange} />
          <input className={input} name="city" placeholder="City" value={form.city} onChange={onChange} />
          <input className={input} name="pincode" placeholder="Pincode" maxLength={6} value={form.pincode} onChange={onChange} />
        </div>

        <h2 className="text-2xl font-bold mt-8 mb-3">Payment Method</h2>
        <label className="flex items-center gap-2 mb-2">
          <input type="radio" checked={method === "COD"} onChange={() => setMethod("COD")} /> Cash on Delivery
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" checked={method === "ONLINE"} onChange={() => setMethod("ONLINE")} /> UPI / Card / Net Banking
        </label>
      </div>

      <div className="border rounded-xl p-5 h-fit">
        <h2 className="text-2xl font-bold mb-4">Order Summary</h2>
        {cart.map((i) => (
          <div key={i.id} className="flex justify-between py-1">
            <span>{i.name} × {i.qty}</span>
            <span>₹{(i.price * i.qty).toLocaleString("en-IN")}</span>
          </div>
        ))}
        <hr className="my-3" />
        <p className="flex justify-between text-xl font-bold">
          <span>Total</span><span>₹{totalPrice.toLocaleString("en-IN")}</span>
        </p>
        {error && <p className="text-red-600 mt-3">{error}</p>}
        <button
          onClick={handlePay}
          disabled={loading}
          className="mt-5 w-full bg-[#088178] text-white py-3 rounded-lg disabled:opacity-50"
        >
          {loading ? "Processing..." : method === "COD" ? "Place Order" : `Pay ₹${totalPrice.toLocaleString("en-IN")}`}
        </button>
      </div>
    </section>
  );
}
