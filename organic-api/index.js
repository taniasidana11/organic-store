const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const productRoutes = require("./routes/productRoute")
const cartRoutes = require("./routes/cartRoutes")
const userRoutes = require("./routes/userRoutes");
const wishlistRoutes = require('./routes/wishListRoutes');
const stripeRoutes = require('./routes/stripeRoutes');
const orderRoutes = require('./routes/OrderRoutes');

dotenv.config()

// Diagnostics: confirm important env vars are loaded (don't print secrets)
console.log('env check -> JWT_SECRET:', !!process.env.JWT_SECRET, 'SECRET_KEY:', !!process.env.SECRET_KEY, 'MONGO_URI:', !!process.env.MONGO_URI);


const app = express();

// http://localhost:8080/api/v1/products
app.use(cors())
app.use("/api/v1/stripe", stripeRoutes)
app.use(express.json())
app.use("/api/v1/products", productRoutes)
app.use("/api/v1/cart", cartRoutes)
app.use("/api/v1/wishlist", wishlistRoutes)
app.use("/api/v1/user", userRoutes)
app.use("/api/v1/order", orderRoutes)
// app.use("/api/v2/products", productRoutes)


app.get("/", (req, res) => {
    res.send("Hello From Organic API")
})

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        const PORT = process.env.PORT || 8080;
        app.listen(PORT, () => {
            console.log("Server is listening on port " + PORT + " and Connected to DB");
        });
    })
    .catch((err) => {
        console.error("Failed to connect to MongoDB:", err && err.message ? err.message : err);
        console.error("Make sure your MongoDB server is running and MONGO_URI in .env is correct.");
        process.exit(1);
    });

// Global handlers for uncaught errors to aid debugging during development
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception thrown:', err);
    process.exit(1);
});
