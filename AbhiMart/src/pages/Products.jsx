import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCart from "../components/ProductCart";
import { getProducts } from "../services/api";
import { sampleProducts } from "../data/sampleProducts";

// FIX: whole file was commented out (no default export) and used Bootstrap classes
// although the project uses Tailwind. Now loads from the backend.
export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingDemo, setUsingDemo] = useState(false);
  const [params] = useSearchParams();
  const search = (params.get("search") || "").toLowerCase();

  useEffect(() => {
    getProducts()
      .then((data) => setProducts(Array.isArray(data) ? data : data.products))
      .catch(() => {
        setProducts(sampleProducts); // backend not running yet
        setUsingDemo(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search));

  if (loading) return <p className="p-10 text-center">Loading...</p>;

  return (
    <section className="px-5 md:px-20 py-10">
      <h2 className="text-3xl font-bold text-center mb-6">Our Products</h2>
      {usingDemo && (
        <p className="text-center text-sm text-orange-600 mb-4">
          Backend not reachable - showing demo products.
        </p>
      )}
      {filtered.length === 0 ? (
        <p className="text-center">No products found.</p>
      ) : (
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((p) => <ProductCart key={p.id} product={p} />)}
        </div>
      )}
    </section>
  );
}
