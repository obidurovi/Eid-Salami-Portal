const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const salamiRouter = require("../server/routes/salami");

let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null };
}

const connectMongo = async () => {
  if (!process.env.MONGO_URI) {
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGO_URI).then((m) => m);
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

const app = express();
app.use(cors());
app.use(express.json());

app.use(async (req, res, next) => {
  try {
    await connectMongo();
  } catch (error) {
    // Continue without DB; routes already support in-memory fallback.
  }
  next();
});

app.use("/api", salamiRouter);

module.exports = app;
