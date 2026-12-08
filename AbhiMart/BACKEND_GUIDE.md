# AbhiMart - Mistakes Found + How to Connect the Backend

## 1. Mistakes found in your code (all fixed in this zip)

| # | File | Mistake | Result |
|---|------|---------|--------|
| 1 | Footer.jsx, Cart.jsx, Login.jsx (and Orders, Register, ProductDetails, ProductCart, api.js) | Files were EMPTY (0 bytes) but App.jsx imports them | Build error: no default export |
| 2 | Navbar.jsx | Used `showCart` / `setShowCart` from CartContext, but the context never provides them | `setShowCart is not a function` crash |
| 3 | Navbar.jsx | Links go to /Shop /Blog /About /Contact - no such routes | Blank page |
| 4 | Navbar.jsx | Uses classes `list`, `navbar_link`, `slider`, but App.css is empty | Mobile menu broken |
| 5 | Products.jsx | Whole file commented out, no export, Bootstrap classes in a Tailwind project | /products crashed |
| 6 | CartContext.jsx | Same product added twice = two rows; no quantity, no total, no clearCart; cart lost on refresh | Wrong cart |
| 7 | (missing) | NO payment page, no /payment route | Added Payment.jsx |
| 8 | api.js | Empty - no backend connection at all | Added |
| 9 | public/ | favicon.svg referenced in index.html but missing | 404 (minor) |
| 10 | Home.jsx | Only a heading, though hero images exist in assets | Rebuilt |

## 2. How the frontend talks to the backend

    React page  ->  src/services/api.js  ->  /api/...  ->  Vite proxy  ->  Backend (localhost:5000)

- `vite.config.js` forwards every `/api/*` request to `http://localhost:5000` (change the port if needed). No CORS problems in development.
- For production set `VITE_API_URL=https://your-backend.com/api` (see `.env.example`, copy it to `.env`).
- Login stores a JWT in localStorage; api.js sends it as `Authorization: Bearer <token>`.

## 3. Endpoints your backend must provide

| Method | URL | Body | Returns |
|--------|-----|------|---------|
| POST | /api/auth/register | {name,email,password} | {message} |
| POST | /api/auth/login | {email,password} | {token, user} |
| GET  | /api/products | - | [{id,name,price,image,description}] |
| GET  | /api/products/:id | - | {id,name,price,image,description} |
| POST | /api/orders (auth) | {items:[{productId,qty}], shippingAddress, paymentMethod:"COD"|"ONLINE"} | {id,total,status} |
| GET  | /api/orders/my (auth) | - | [{id,total,status,paymentMethod}] |
| POST | /api/payments/create (auth) | {orderId} | {razorpayOrderId, amount (paise), currency} |
| POST | /api/payments/verify (auth) | {orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature} | {success:true} |

Errors must be JSON like `{ "message": "Email already used" }` with a non-200 status - the frontend shows `message`.

## 4. Minimal Node/Express example (payment part)

    npm i express cors jsonwebtoken bcryptjs razorpay dotenv

    // server.js
    import express from "express";
    import cors from "cors";
    import crypto from "crypto";
    import Razorpay from "razorpay";

    const app = express();
    app.use(cors({ origin: "http://localhost:5173" }));
    app.use(express.json());

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    app.post("/api/payments/create", auth, async (req, res) => {
      const order = await Order.findById(req.body.orderId);       // your DB
      const rp = await razorpay.orders.create({
        amount: Math.round(order.total * 100),                    // paise
        currency: "INR",
        receipt: String(order.id),
      });
      order.razorpayOrderId = rp.id; await order.save();
      res.json({ razorpayOrderId: rp.id, amount: rp.amount, currency: rp.currency });
    });

    app.post("/api/payments/verify", auth, async (req, res) => {
      const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
      const expected = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(razorpay_order_id + "|" + razorpay_payment_id)
        .digest("hex");
      if (expected !== razorpay_signature)
        return res.status(400).json({ message: "Payment verification failed" });
      await Order.updateOne({ _id: orderId }, { status: "PAID" });
      res.json({ success: true });
    });

    app.listen(5000);

## 5. Security rules (important for payments)

1. Backend must recalculate the total from product ids in the DB. Never trust a price sent from the browser.
2. Keep RAZORPAY_KEY_SECRET only on the backend (.env), never in React. Only the key ID goes in VITE_RAZORPAY_KEY_ID.
3. Always verify the payment signature on the backend before marking an order PAID.

## 6. Run it

    npm install
    cp .env.example .env
    npm run dev          # frontend -> http://localhost:5173
    # start your backend on port 5000 in another terminal

If the backend is not running, the Products page shows demo products so you can still test the UI.
