import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const paymentMethodOptions = ["bKash", "Nagad", "Bank"];
const bkashTrxIdRegex = /^[A-Z0-9]{10}$/;
const genericTrxIdRegex = /^[A-Za-z0-9]{8,30}$/;

const FALLBACK_DETAILS = {
  owner: "Obidur Rahman",
  city: "Dhaka, Bangladesh",
  note: "Eid Mubarak! Your salami and duas mean a lot to me.",
  payment: {
    bkash: {
      number: "01518951708",
      accountType: "Personal",
    },
    nagad: {
      number: "01732496375",
      accountType: "Personal",
    },
    bank: {
      bankName: "Islami Bank Limited",
      branch: "Kasba Branch",
      accountName: "MD Obidur Rahman Bhuiyan",
      accountNumber: "20503446700096511",
      routing: "",
      swift: "",
    },
  },
};

const isValidTrxId = (trxId, paymentMethod) => {
  if (paymentMethod === "bKash") {
    return bkashTrxIdRegex.test(trxId);
  }
  return genericTrxIdRegex.test(trxId);
};

function ThreeScene() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x061a16, 8, 22);
    const camera = new THREE.PerspectiveCamera(55, mount.clientWidth / mount.clientHeight, 0.1, 1000);
    camera.position.z = 8;
    camera.position.y = 0.2;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xfff7da, 0.45);
    const warmLight = new THREE.PointLight(0xffd28a, 1.8, 100);
    warmLight.position.set(3, 3, 5);
    const mintLight = new THREE.PointLight(0x70e5cc, 0.9, 80);
    mintLight.position.set(-4, -2, 4);
    scene.add(ambient, warmLight, mintLight);

    const crescentGroup = new THREE.Group();
    const crescentShape = new THREE.Shape();
    crescentShape.absarc(0, 0, 1.28, 0, Math.PI * 2, false);
    const crescentHole = new THREE.Path();
    crescentHole.absarc(0.62, 0.04, 1.12, 0, Math.PI * 2, true);
    crescentShape.holes.push(crescentHole);

    const crescentMoon = new THREE.Mesh(
      new THREE.ExtrudeGeometry(crescentShape, {
        depth: 0.18,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.03,
        bevelSegments: 4,
        curveSegments: 48,
      }),
      new THREE.MeshStandardMaterial({
        color: 0xffd07f,
        roughness: 0.25,
        metalness: 0.45,
        emissive: 0x5a3813,
        emissiveIntensity: 0.35,
      })
    );
    crescentMoon.rotation.x = -0.08;
    crescentMoon.position.z = -0.12;

    const moonStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfff2bf,
        emissive: 0xffd88c,
        emissiveIntensity: 0.65,
        roughness: 0.2,
        metalness: 0.25,
      })
    );
    moonStar.position.set(1.0, 0.34, 0.18);

    crescentGroup.add(crescentMoon, moonStar);
    crescentGroup.rotation.z = 0.35;
    crescentGroup.position.set(0.2, 0.1, 0);
    scene.add(crescentGroup);

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xffc56f,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.03, 24, 100), ringMaterial.clone());
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.02, 24, 100), ringMaterial.clone());
    ringB.material.opacity = 0.28;
    ringA.rotation.x = Math.PI / 2;
    ringB.rotation.x = Math.PI / 2;
    scene.add(ringA, ringB);

    const lanternGroup = new THREE.Group();
    const createLantern = (x, y, z, color) => {
      const group = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.23, 0.48, 14, 1, true),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.25,
          roughness: 0.35,
          metalness: 0.15,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
        })
      );
      const top = new THREE.Mesh(
        new THREE.ConeGeometry(0.16, 0.12, 12),
        new THREE.MeshStandardMaterial({ color: 0xf5be67, metalness: 0.55, roughness: 0.25 })
      );
      const bottom = top.clone();
      top.position.y = 0.29;
      bottom.position.y = -0.29;
      bottom.rotation.x = Math.PI;
      group.add(body, top, bottom);
      group.position.set(x, y, z);
      return group;
    };

    const lanternLeft = createLantern(-2.25, 0.35, -0.55, 0x7be2c3);
    const lanternRight = createLantern(2.3, -0.15, -0.6, 0xff8db7);
    const lanternTop = createLantern(0.1, 1.55, -1.2, 0xffdd95);
    lanternGroup.add(lanternLeft, lanternRight, lanternTop);
    scene.add(lanternGroup);

    const starsGeometry = new THREE.BufferGeometry();
    const starCount = 1200;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPositions[i] = (Math.random() - 0.5) * 20;
      starPositions[i + 1] = (Math.random() - 0.5) * 12;
      starPositions[i + 2] = (Math.random() - 0.5) * 12;
    }
    starsGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starsMaterial = new THREE.PointsMaterial({ color: 0xfff1c3, size: 0.03, transparent: true });
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);

    const confettiGeometry = new THREE.BufferGeometry();
    const confettiCount = 220;
    const confettiPositions = new Float32Array(confettiCount * 3);
    for (let i = 0; i < confettiCount * 3; i += 3) {
      confettiPositions[i] = (Math.random() - 0.5) * 8;
      confettiPositions[i + 1] = (Math.random() - 0.5) * 5;
      confettiPositions[i + 2] = (Math.random() - 0.5) * 4;
    }
    confettiGeometry.setAttribute("position", new THREE.BufferAttribute(confettiPositions, 3));
    const confetti = new THREE.Points(
      confettiGeometry,
      new THREE.PointsMaterial({ size: 0.05, color: 0xff8db7, transparent: true, opacity: 0.75 })
    );
    scene.add(confetti);

    const resize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };

    let frame;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = performance.now() * 0.001;
      crescentGroup.rotation.y = t * 0.35;
      crescentGroup.position.y = 0.1 + Math.sin(t * 1.2) * 0.09;
      ringA.rotation.z = t * 0.16;
      ringB.rotation.z = -t * 0.12;
      lanternLeft.position.y = 0.35 + Math.sin(t * 1.6) * 0.1;
      lanternRight.position.y = -0.15 + Math.sin(t * 1.35 + 1.3) * 0.09;
      lanternTop.position.y = 1.55 + Math.sin(t * 1.8 + 0.8) * 0.08;
      stars.rotation.y = t * 0.03;
      confetti.rotation.y = -t * 0.08;
      confetti.position.y = Math.sin(t * 0.8) * 0.08;
      renderer.render(scene, camera);
    };

    animate();
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      mount.removeChild(renderer.domElement);
      renderer.dispose();
      starsGeometry.dispose();
      confettiGeometry.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) {
          obj.geometry.dispose();
        }
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
    };
  }, []);

  return <div className="three-scene" ref={mountRef} aria-hidden="true" />;
}

function PaymentCard({ title, detail, onAction, actionLabel, accent, icon }) {
  return (
    <article className="payment-card" style={{ "--accent": accent }}>
      <header>
        <p>{title}</p>
        <span>{icon}</span>
      </header>
      <h3>{detail.primary}</h3>
      <ul>
        {detail.lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <button onClick={() => onAction(detail)}>{actionLabel}</button>
    </article>
  );
}

function PaymentMethodChips({ value, onChange, options }) {
  return (
    <div className="method-picker" role="radiogroup" aria-label="Payment Method">
      <p>Payment Method</p>
      <div className="method-chip-row">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={option === value}
            className={`method-chip ${option === value ? "active" : ""}`}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [details, setDetails] = useState(FALLBACK_DETAILS);
  const [toast, setToast] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [submitterName, setSubmitterName] = useState("");
  const [form, setForm] = useState({
    name: "",
    senderEmail: "",
    amount: "",
    paymentMethod: "bKash",
    transactionRef: "",
    message: "",
  });

  useEffect(() => {
    const load = async () => {
      const detailsRes = await fetch("/api/details");
      if (!detailsRes.ok) {
        throw new Error("details api failed");
      }
      const detailsJson = await detailsRes.json();
      setDetails(detailsJson);
    };

    load().catch(() => {
      setToast("Live data is delayed. Showing saved portal details.");
    });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast("Copied to clipboard");
    } catch (error) {
      setToast("Copy failed. Please copy manually.");
    }
  };

  const openPaymentApp = (provider) => {
    const links = {
      bKash: {
        app: "bkash://payment",
        androidIntent:
          "intent://payment#Intent;scheme=bkash;package=com.bKash.customerapp;end",
        web: "https://www.bkash.com/",
      },
      Nagad: { app: "nagad://payment", web: "https://www.nagad.com.bd/" },
    };

    const target = links[provider];
    if (!target) {
      return;
    }

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile) {
      setToast(`Open this page on your mobile to launch ${provider} app directly.`);
      return;
    }

    setToast(`Opening ${provider} app...`);
    const isAndroid = /Android/i.test(navigator.userAgent);
    let appOpened = false;

    const markOpened = () => {
      if (document.visibilityState === "hidden") {
        appOpened = true;
      }
    };

    const cleanup = () => {
      window.removeEventListener("blur", markOpened);
      document.removeEventListener("visibilitychange", markOpened);
      window.removeEventListener("pagehide", markOpened);
    };

    window.addEventListener("blur", markOpened);
    document.addEventListener("visibilitychange", markOpened);
    window.addEventListener("pagehide", markOpened);

    const fallbackTimer = setTimeout(() => {
      cleanup();
      if (!appOpened && document.visibilityState === "visible") {
        window.location.href = target.web;
      }
    }, 1800);

    const launchUrl = isAndroid && target.androidIntent ? target.androidIntent : target.app;
    window.location.href = launchUrl;

    setTimeout(() => {
      clearTimeout(fallbackTimer);
      cleanup();
    }, 3200);
  };

  const submitWish = async (event) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    if (
      !form.name.trim() ||
      !form.senderEmail.trim() ||
      !form.message.trim() ||
      !form.transactionRef.trim() ||
      !form.amount
    ) {
      setToast("Name, email, amount, message and TrxID are required");
      return;
    }

    const amountValue = Number(form.amount);
    if (!Number.isFinite(amountValue) || amountValue <= 0) {
      setToast("Salami amount must be greater than 0");
      return;
    }

    const trxId = form.transactionRef.trim().toUpperCase();
    if (!isValidTrxId(trxId, form.paymentMethod)) {
      setToast("Invalid trxID");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          senderEmail: form.senderEmail,
          amount: amountValue,
          paymentMethod: form.paymentMethod,
          transactionRef: trxId,
          message: form.message,
        }),
      });
      const created = await res.json();
      if (!res.ok) {
        setToast(created?.error || "Could not send your message");
        return;
      }
      setSubmitterName(form.name.trim());
      setShowSuccessPopup(true);
      setForm({
        name: "",
        senderEmail: "",
        amount: "",
        paymentMethod: "bKash",
        transactionRef: "",
        message: "",
      });
      setToast(created?.message || "Submitted successfully");
    } catch (error) {
      setToast("Network issue while sending your request");
    } finally {
      setIsSubmitting(false);
    }
  };

  const paymentCards = details
    ? [
        {
          title: "bKash",
          icon: "BK",
          accent: "#e9118f",
          actionLabel: "Pay via bKash App",
          action: () => openPaymentApp("bKash"),
          detail: {
            primary: details.payment.bkash.number,
            lines: [
              `Type: ${details.payment.bkash.accountType}`,
              "Please send screenshot after transfer",
            ],
            copyValue: `bKash ${details.payment.bkash.number}`,
          },
        },
        {
          title: "Nagad",
          icon: "NG",
          accent: "#ff6b2c",
          actionLabel: "Pay via Nagad App",
          action: () => openPaymentApp("Nagad"),
          detail: {
            primary: details.payment.nagad.number,
            lines: [`Type: ${details.payment.nagad.accountType}`, "Reference: Eid Salami"],
            copyValue: `Nagad ${details.payment.nagad.number}`,
          },
        },
        {
          title: "Bank Transfer",
          icon: "BNK",
          accent: "#2f76ff",
          actionLabel: "Copy Bank Details",
          action: (detail) => copyText(detail.copyValue),
          detail: {
            primary: details.payment.bank.accountNumber,
            lines: [
              `${details.payment.bank.bankName}, ${details.payment.bank.branch}`,
              `A/C Name: ${details.payment.bank.accountName}`,
              details.payment.bank.routing ? `Routing: ${details.payment.bank.routing}` : null,
              details.payment.bank.swift ? `SWIFT: ${details.payment.bank.swift}` : null,
            ].filter(Boolean),
            copyValue: [
              details.payment.bank.accountName,
              details.payment.bank.accountNumber,
              details.payment.bank.bankName,
              details.payment.bank.branch,
              details.payment.bank.routing,
              details.payment.bank.swift,
            ]
              .filter(Boolean)
              .join(" | "),
          },
        },
      ]
    : [];

  return (
    <div className="page">
      <div className="bg-orb bg-orb-a" />
      <div className="bg-orb bg-orb-b" />

      <header className="hero">
        <div className="hero-copy">
          <p className="kicker">Eidy Festival 2026</p>
          <h1>{details ? `${details.owner}'s Eid Salami Portal` : "Obidur Rahman's Eid Salami Portal"}</h1>
          <p className="city">{details?.city || "Bangladesh"}</p>
          <p className="festival-badge">Crescent Night • Lantern Glow • Eid Blessings</p>
          <p className="note">{details?.note || "Preparing your festive Eidy experience and payment channels..."}</p>

          <div className="eid-celebration">
            <div>
              <strong>Eid Is Live</strong>
              <span>Celebrating together with joy and gratitude</span>
            </div>
            <div>
              <strong>Salami Open</strong>
              <span>Send your Eidy anytime during Eid days</span>
            </div>
            <div>
              <strong>Dua Matters</strong>
              <span>Your wishes and prayers are always appreciated</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <ThreeScene />
        </div>
      </header>

      <main>
        <section className="payment-grid">
          {paymentCards.map((card) => (
            <PaymentCard
              key={card.title}
              {...card}
              onAction={(detail) => card.action(detail)}
            />
          ))}
        </section>

        <section className="wish-section">
          <div className="wish-form-wrap">
            <h2>Send Eidy Confirmation</h2>
            <form onSubmit={submitWish}>
              <input
                type="text"
                placeholder="Your name"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
              <input
                type="email"
                placeholder="Your email"
                value={form.senderEmail}
                onChange={(e) => setForm((prev) => ({ ...prev, senderEmail: e.target.value }))}
              />
              <input
                type="number"
                min="1"
                placeholder="Salami amount (required)"
                value={form.amount}
                onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                required
              />
              <PaymentMethodChips
                value={form.paymentMethod}
                options={paymentMethodOptions}
                onChange={(method) => setForm((prev) => ({ ...prev, paymentMethod: method }))}
              />
              <input
                type="text"
                placeholder="Transaction ID (required)"
                value={form.transactionRef}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    transactionRef: e.target.value.replace(/\s+/g, "").toUpperCase(),
                  }))
                }
                required
              />
              <textarea
                rows="4"
                placeholder="Dua or message"
                value={form.message}
                onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
              />
              <button type="submit" className="submit-btn" disabled={isSubmitting} aria-busy={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    Submitting...
                  </>
                ) : (
                  "Submit to Inbox"
                )}
              </button>
            </form>
          </div>

          <div className="wish-wall">
            <h2>Private Eidy Inbox</h2>
            <p className="empty">
              This form sends your salami details directly to the owner's email inbox.
            </p>
            <p className="empty">Please include a transaction reference after payment for quick confirmation.</p>
            <p className="empty">
              {form.paymentMethod === "bKash"
                ? "bKash TrxID format: exactly 10 letters/numbers (example: DCJ7B3TYAZ)."
                : "TrxID format: 8-30 letters or numbers, no spaces."}
            </p>
            <p className="empty">No public feed is shown, keeping submissions private.</p>
          </div>
        </section>
      </main>

      {showSuccessPopup ? (
        <div className="success-popup-backdrop" role="dialog" aria-modal="true" aria-labelledby="success-title">
          <div className="success-popup">
            <p className="success-kicker">Eidy Submission Confirmed</p>
            <h3 id="success-title">Eid Mubarak</h3>
            <p>
              {submitterName ? `Thank you, ${submitterName}. ` : "Thank you. "}
              I have received your Eid Salami successfully.
            </p>
            <p>I sincerely appreciate your generosity, support, and kind wishes.</p>
            <button type="button" onClick={() => setShowSuccessPopup(false)}>
              Close
            </button>
          </div>
        </div>
      ) : null}

      {toast ? <aside className="toast">{toast}</aside> : null}
    </div>
  );
}
