import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProduct } from "../services/api";
import { sampleProducts } from "../data/sampleProducts";
import { useCart } from "../context/CartContext";

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    getProduct(id)
      .then(setProduct)
      .catch(() => setProduct(sampleProducts.find((p) => String(p.id) === id) || false));
  }, [id]);

  if (product === null) return <p className="p-10 text-center">Loading...</p>;
  if (product === false) return <p className="p-10 text-center">Product not found.</p>;

  return (
    <section className="px-5 md:px-20 py-10 flex flex-col md:flex-row gap-10">
      <img src={product.image} alt={product.name} className="md:w-1/2 rounded-xl" />
      <div>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="text-2xl text-green-700 font-bold mt-3">₹{Number(product.price).toLocaleString("en-IN")}</p>
        <p className="mt-3 text-gray-600">{product.description}</p>
        <button onClick={() => addToCart(product)} className="mt-6 bg-[#088178] text-white px-6 py-3 rounded-lg">
          Add to Cart
        </button>
      </div>
    </section>
  );
}
