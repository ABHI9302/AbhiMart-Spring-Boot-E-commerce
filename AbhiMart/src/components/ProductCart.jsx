import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function ProductCart({ product }) {
  const { addToCart } = useCart();
  return (
    <div className="border rounded-xl shadow-sm p-3 flex flex-col">
      <Link to={`/products/${product.id}`}>
        <img src={product.image} alt={product.name} className="h-52 w-full object-cover rounded-lg" />
      </Link>
      <h3 className="font-bold mt-3">{product.name}</h3>
      <p className="text-green-700 font-bold">₹{Number(product.price).toLocaleString("en-IN")}</p>
      <button
        onClick={() => addToCart(product)}
        className="mt-auto bg-[#088178] text-white rounded-lg py-2 hover:opacity-90"
      >
        Add to Cart
      </button>
    </div>
  );
}
