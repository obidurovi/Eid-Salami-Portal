const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const salamiRouter = require("./routes/salami");

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());
app.use("/api", salamiRouter);

const clientDist = path.join(__dirname, "..", "client", "dist");
app.use(express.static(clientDist));

app.get("*", (req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

const startServer = async () => {
  try {
    if (process.env.MONGO_URI) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("Connected to MongoDB");
    } else {
      console.log("MONGO_URI not found. Running with in-memory fallback for wishes.");
    }
  } catch (error) {
    console.log("MongoDB connection failed. Continuing with in-memory fallback.");
  }

  app.listen(port, () => {
    console.log(`Eid Salami server running on http://localhost:${port}`);
  });
};

startServer();
