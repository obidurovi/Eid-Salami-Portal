const express = require("express");
const nodemailer = require("nodemailer");
const SalamiWish = require("../models/SalamiWish");

const router = express.Router();

const fallbackWishes = [];
const DEFAULT_OWNER_EMAIL = "mdobidurrahman099@gmail.com";
const bkashTrxIdRegex = /^[A-Z0-9]{10}$/;
const genericTrxIdRegex = /^[A-Za-z0-9]{8,30}$/;

const isValidTrxId = (trxId, paymentMethod) => {
  if (paymentMethod === "bKash") {
    return bkashTrxIdRegex.test(trxId);
  }
  return genericTrxIdRegex.test(trxId);
};

const hasSmtpConfig = () => {
  const pass = process.env.SMTP_PASS || "";
  const hasValidPass = Boolean(pass) && !pass.includes("REPLACE_WITH");
  const hasServiceAuth = process.env.SMTP_SERVICE && process.env.SMTP_USER && hasValidPass;
  const hasHostAuth = process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && hasValidPass;
  return Boolean(hasServiceAuth || hasHostAuth);
};

const createTransporter = () => {
  if (!hasSmtpConfig()) {
    return null;
  }

  if (process.env.SMTP_SERVICE) {
    return nodemailer.createTransport({
      service: process.env.SMTP_SERVICE,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const getDetails = () => ({
  owner: process.env.OWNER_NAME || "Obidur Rahman",
  email: process.env.OWNER_EMAIL || "mdobidurrahman099@gmail.com",
  city: process.env.OWNER_CITY || "Dhaka, Bangladesh",
  eidDate: process.env.EID_DATE || "2026-03-21T00:00:00+06:00",
  note:
    process.env.PERSONAL_NOTE ||
    "Eid Mubarak! Your salami and duas are deeply appreciated.",
  payment: {
    bkash: {
      number: process.env.BKASH_NUMBER || "01518951708",
      accountType: process.env.BKASH_ACCOUNT_TYPE || "Personal",
    },
    nagad: {
      number: process.env.NAGAD_NUMBER || "01732496375",
      accountType: process.env.NAGAD_ACCOUNT_TYPE || "Personal",
    },
    bank: {
      bankName: process.env.BANK_NAME || "Islami Bank Limited",
      branch: process.env.BANK_BRANCH || "Kasba Branch",
      accountName: process.env.BANK_ACCOUNT_NAME || "MD Obidur Rahman Bhuiyan",
      accountNumber: process.env.BANK_ACCOUNT_NUMBER || "20503446700096511",
      routing: process.env.BANK_ROUTING || "",
      swift: process.env.BANK_SWIFT || "",
    },
  },
});

router.get("/details", (req, res) => {
  res.json(getDetails());
});

router.get("/wishes", async (req, res) => {
  try {
    const wishes = await SalamiWish.find().sort({ createdAt: -1 }).limit(30).lean();
    return res.json(wishes);
  } catch (error) {
    return res.json(fallbackWishes);
  }
});

router.post("/wishes", async (req, res) => {
  const { name, senderEmail, amount, message, paymentMethod, transactionRef } = req.body || {};
  const parsedAmount = Number(amount);

  if (!name || !senderEmail || !message || !transactionRef || amount === undefined || amount === null) {
    return res.status(400).json({ error: "Name, email, amount, message and TrxID are required." });
  }

  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    return res.status(400).json({ error: "Salami amount must be greater than 0" });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(String(senderEmail).trim())) {
    return res.status(400).json({ error: "A valid sender email is required." });
  }

  const selectedMethod = ["bKash", "Nagad", "Bank"].includes(paymentMethod)
    ? paymentMethod
    : "Unknown";

  const trxId = String(transactionRef).trim().toUpperCase();
  if (!isValidTrxId(trxId, selectedMethod)) {
    return res.status(400).json({ error: "Invalid trxID" });
  }

  const ownerEmail = process.env.OWNER_EMAIL || DEFAULT_OWNER_EMAIL;

  const transporter = createTransporter();
  if (!transporter) {
    return res.status(500).json({
      error: "SMTP is not configured yet. Please set SMTP settings in .env to receive emails.",
    });
  }

  const payload = {
    name: String(name).trim().slice(0, 40),
    senderEmail: String(senderEmail).trim().slice(0, 120),
    amount: parsedAmount,
    message: String(message).trim().slice(0, 200),
    paymentMethod: selectedMethod,
    transactionRef: trxId,
  };

  const subject = `Eid Salami Submission from ${payload.name}`;
  const lines = [
    "New Eid Salami form submission:",
    "",
    `Name: ${payload.name}`,
    `Sender Email: ${payload.senderEmail}`,
    `Payment Method: ${payload.paymentMethod}`,
    `Amount: BDT ${payload.amount}`,
    `Transaction Ref: ${payload.transactionRef || "N/A"}`,
    `Message: ${payload.message}`,
  ];

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#1b1f2a;">
      <h2 style="margin:0 0 12px;">New Eid Salami Submission</h2>
      <p><strong>Name:</strong> ${payload.name}</p>
      <p><strong>Sender Email:</strong> ${payload.senderEmail}</p>
      <p><strong>Payment Method:</strong> ${payload.paymentMethod}</p>
      <p><strong>Amount:</strong> BDT ${payload.amount}</p>
      <p><strong>Transaction Ref:</strong> ${payload.transactionRef || "N/A"}</p>
      <p><strong>Message:</strong> ${payload.message}</p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: ownerEmail,
      replyTo: payload.senderEmail,
      subject,
      text: lines.join("\n"),
      html,
    });

    const created = await SalamiWish.create(payload);
    return res.status(201).json({
      _id: created._id,
      message: "Submitted successfully. Your message was sent to the inbox.",
    });
  } catch (error) {
    const fallback = {
      ...payload,
      _id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    fallbackWishes.unshift(fallback);
    return res.status(500).json({ error: "Could not send email right now. Please try again." });
  }
});

module.exports = router;
