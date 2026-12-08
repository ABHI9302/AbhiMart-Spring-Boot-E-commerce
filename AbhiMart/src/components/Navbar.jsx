
import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import logo from "../assets/home-page/logo.png";
import menu from "../assets/home-page/menu.png";
import { useCart } from "../context/CartContext";

const links = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Shop" },
  { to: "/orders", label: "Orders" },
  { to: "/login", label: "Login" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { totalItems } = useCart();

  const linkClass = ({ isActive }) =>
    `font-bold text-lg hover:text-green-700 ${
      isActive ? "text-green-700" : "text-black"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-[#e3e6f3] shadow-sm px-5 md:px-12 py-3">
      <nav className="flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center">
          <img
            src={logo}
            alt="AbhiMart Logo"
            className="w-38 h-18 md:w-50 md:h-25 object-contain"
          />
        </Link>

        {/* Mobile Menu */}
        <img
          src={menu}
          alt="menu"
          className="w-10 h-10 md:hidden cursor-pointer"
          onClick={() => setOpen(!open)}
        />

        {/* Navigation Links */}
        <ul
          className={`${
            open ? "flex" : "hidden"
          } md:flex absolute md:static top-full left-0 w-full md:w-auto
          flex-col md:flex-row items-center gap-5 md:gap-8
          bg-[#e3e6f3] py-5 md:py-0`}
          onClick={() => setOpen(false)}
        >
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end={l.to === "/"}
                className={linkClass}
              >
                {l.label}
              </NavLink>
            </li>
          ))}

          <li>
            <NavLink to="/cart" className={linkClass}>
              Cart ({totalItems})
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}
