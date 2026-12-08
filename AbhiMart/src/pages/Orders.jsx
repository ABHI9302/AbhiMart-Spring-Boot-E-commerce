import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyOrders } from "../services/api";

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyOrders()
      .then((d) => setOrders(Array.isArray(d) ? d : d.orders))
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="p-16 text-center">
        <p className="text-red-600 mb-3">{error}</p>
        <Link to="/login" className="text-green-700 underline">Login to see your orders</Link>
      </div>
    );
  }
  if (!orders) return <p className="p-10 text-center">Loading...</p>;
  if (orders.length === 0) return <p className="p-10 text-center">No orders yet.</p>;

  return (
    <section className="px-5 md:px-20 py-10">
      <h2 className="text-3xl font-bold mb-6">My Orders</h2>
      {orders.map((o) => (
        <div key={o.id} className="border rounded-xl p-4 mb-3 flex justify-between">
          <div>
            <p className="font-bold">Order #{o.id}</p>
            <p className="text-sm text-gray-600">{o.paymentMethod} · {o.status}</p>
          </div>
          <p className="font-bold">₹{Number(o.total).toLocaleString("en-IN")}</p>
        </div>
      ))}
    </section>
  );
}
