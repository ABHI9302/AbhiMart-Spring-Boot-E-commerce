import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { cart, updateQty, removeFromCart, totalPrice } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="p-16 text-center">
        <p className="mb-4">Your cart is empty.</p>
        <Link to="/products" className="text-green-700 underline">Continue shopping</Link>
      </div>
    );
  }

  return (
    <section className="px-5 md:px-20 py-10">
      <h2 className="text-3xl font-bold mb-6">Your Cart</h2>
      {cart.map((item) => (
        <div key={item.id} className="flex items-center gap-4 border-b py-4">
          <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded" />
          <div className="flex-1">
            <p className="font-bold">{item.name}</p>
            <p>₹{item.price.toLocaleString("en-IN")}</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="px-2 border rounded" onClick={() => updateQty(item.id, item.qty - 1)}>-</button>
            <span>{item.qty}</span>
            <button className="px-2 border rounded" onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
          </div>
          <p className="w-24 text-right font-bold">₹{(item.price * item.qty).toLocaleString("en-IN")}</p>
          <button className="text-red-600" onClick={() => removeFromCart(item.id)}>Remove</button>
        </div>
      ))}
      <div className="text-right mt-6">
        <p className="text-xl font-bold">Total: ₹{totalPrice.toLocaleString("en-IN")}</p>
        <button onClick={() => navigate("/payment")} className="mt-4 bg-[#088178] text-white px-6 py-3 rounded-lg">
          Proceed to Payment
        </button>
      </div>
    </section>
  );
}
