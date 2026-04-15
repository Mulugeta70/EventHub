import { useState, useEffect } from "react";
import "./PaymentModal.css";

type Props = {
  event: {
    id: string;
    title: string;
    datetime: string;
    price?: number;
  };
  onClose: () => void;
  onSuccess: () => void;
};

export default function PaymentModal({ event, onClose, onSuccess }: Props) {
  const [step, setStep] = useState<"form" | "processing" | "success">("form");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [cardName, setCardName] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});


  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  
  function formatCardNumber(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
  }

  function formatExpiry(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return digits.slice(0, 2) + " / " + digits.slice(2);
    return digits;
  }

  function detectCardBrand(num: string): string {
    const d = num.replace(/\s/g, "");
    if (/^4/.test(d)) return "visa";
    if (/^5[1-5]/.test(d) || /^2[2-7]/.test(d)) return "mastercard";
    if (/^3[47]/.test(d)) return "amex";
    if (/^6(?:011|5)/.test(d)) return "discover";
    return "";
  }


  function validate(): boolean {
    const errs: Record<string, string> = {};
    const digits = cardNumber.replace(/\s/g, "");

    if (!cardName.trim()) errs.cardName = "Name is required";
    if (digits.length < 15) errs.cardNumber = "Enter a valid card number";
    if (expiry.replace(/\D/g, "").length < 4) errs.expiry = "Enter MM/YY";
    if (cvc.length !== 3) errs.cvc = "CVC must be 3 digits";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  
  function handleSubmit() {
    if (!validate()) return;

    setStep("processing");

    
    setTimeout(() => {
      setStep("success");
    }, 2200);
  }

  function handleSuccessDone() {
    onSuccess();
    onClose();
  }

  const price = event.price ?? 0;
  const fee = +(price * 0.029 + 0.3).toFixed(2);
  const total = +(price + fee).toFixed(2);
  const brand = detectCardBrand(cardNumber);

  return (
    <div className="payment-overlay" onClick={onClose}>
      <div className="payment-modal" onClick={(e) => e.stopPropagation()}>
        {/* ── Close button ── */}
        <button className="payment-close" onClick={onClose} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M4.5 4.5l9 9M13.5 4.5l-9 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {step === "form" && (
          <>
            {/* ── Header ── */}
            <div className="payment-header">
              <div className="payment-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M2 10h20" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M6 15h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <h2 className="payment-title">Checkout</h2>
                <p className="payment-subtitle">{event.title}</p>
              </div>
            </div>

            {/* ── Price breakdown ── */}
            <div className="payment-summary">
              <div className="payment-row">
                <span>Ticket</span>
                <span>${price.toFixed(2)}</span>
              </div>
              <div className="payment-row sub">
                <span>Service fee</span>
                <span>${fee.toFixed(2)}</span>
              </div>
              <div className="payment-divider" />
              <div className="payment-row total">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {/* ── Card form ── */}
            <div className="payment-form">
              <div className="payment-field">
                <label>Name on card</label>
                <input
                  type="text"
                  placeholder="Jane Smith"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className={errors.cardName ? "field-error" : ""}
                />
                {errors.cardName && <span className="payment-error">{errors.cardName}</span>}
              </div>

              <div className="payment-field">
                <label>Card number</label>
                <div className="card-input-wrap">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    className={errors.cardNumber ? "field-error" : ""}
                  />
                  {brand && (
                    <span className={`card-brand ${brand}`}>
                      {brand === "visa" && "VISA"}
                      {brand === "mastercard" && "MC"}
                      {brand === "amex" && "AMEX"}
                      {brand === "discover" && "DISC"}
                    </span>
                  )}
                </div>
                {errors.cardNumber && <span className="payment-error">{errors.cardNumber}</span>}
              </div>

              <div className="payment-row-fields">
                <div className="payment-field">
                  <label>Expiry</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="MM / YY"
                    value={expiry}
                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                    className={errors.expiry ? "field-error" : ""}
                  />
                  {errors.expiry && <span className="payment-error">{errors.expiry}</span>}
                </div>
                <div className="payment-field">
                  <label>CVC</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    placeholder="123"
                    maxLength={3}
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 3))}
                    className={errors.cvc ? "field-error" : ""}
                  />
                  {errors.cvc && <span className="payment-error">{errors.cvc}</span>}
                </div>
              </div>
            </div>

            {/* ── Pay button ── */}
            <button className="payment-submit" onClick={handleSubmit}>
              Pay ${total.toFixed(2)}
            </button>

            <p className="payment-secure">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              Secured with SSL encryption · Demo mode
            </p>
          </>
        )}

        {step === "processing" && (
          <div className="payment-processing">
            <div className="payment-spinner" />
            <p className="payment-proc-text">Processing payment…</p>
            <p className="payment-proc-sub">Do not close this window</p>
          </div>
        )}

        {step === "success" && (
          <div className="payment-success">
            <div className="payment-check">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18" stroke="#34d399" strokeWidth="2.5" />
                <path d="M12 20l6 6 10-12" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="payment-success-title">Payment Successful!</h3>
            <p className="payment-success-sub">
              Your ticket for <strong>{event.title}</strong> has been confirmed.
            </p>
            <p className="payment-receipt">
              ${total.toFixed(2)} charged · Confirmation sent to your email
            </p>
            <button className="payment-submit" onClick={handleSuccessDone}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}