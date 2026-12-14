
const express = require("express");
const cors = require("cors");
const dns = require("dns");

require("dotenv").config();

// Fix Node.js DNS resolution
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.use("/api/transactions", require("./routes/transactionRoutes"));

app.get("/", (req, res) => {
    res.send("Welcome to PennyWise API");
});

app.listen(process.env.PORT || 5000, () => {
    console.log("Server running on port 5000");
});
