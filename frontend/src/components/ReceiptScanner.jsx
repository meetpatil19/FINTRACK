import React, { useState } from "react";
import Tesseract from "tesseract.js";
import { Upload, Loader2, CheckCircle2 } from "lucide-react";

function parseReceiptText(text) {
  // 1. Try to find amount near "Total", otherwise pick the largest decimal/price number
  const totalRegex = /(?:total|grand\s*total|amount\s*paid|net\s*amount)[:\s₹$]*([\d,]+\.\d{2}|\d{2,6})/i;
  const totalMatch = text.match(totalRegex);
  let amount = "";

  if (totalMatch) {
    amount = totalMatch[1].replace(/,/g, "");
  } else {
    const allPrices = [...text.matchAll(/(?:₹|rs\.?|\$)?\s*(\d{1,5}(?:,\d{3})*\.\d{2})/gi)]
      .map((m) => parseFloat(m[1].replace(/,/g, "")))
      .filter((n) => !isNaN(n) && n > 0 && n < 100000);
    if (allPrices.length > 0) {
      amount = Math.max(...allPrices).toFixed(2);
    }
  }

  // 2. Try to detect date (DD/MM/YYYY, DD-MM-YYYY, or YYYY-MM-DD)
  let date = "";
  const isoMatch = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  const dmyMatch = text.match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})\b/);

  if (isoMatch) {
    date = isoMatch[0];
  } else if (dmyMatch) {
    let [, d, m, y] = dmyMatch;
    if (y.length === 2) y = "20" + y;
    const dd = d.padStart(2, "0");
    const mm = m.padStart(2, "0");
    if (Number(mm) >= 1 && Number(mm) <= 12 && Number(dd) >= 1 && Number(dd) <= 31) {
      date = `${y}-${mm}-${dd}`;
    }
  }

  return { amount, date };
}

export default function ReceiptScanner({ onScanResult }) {
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreviewUrl(URL.createObjectURL(file));
    setScanning(true);
    setProgress(0);
    setStatus("Reading receipt...");

    try {
      const { data } = await Tesseract.recognize(file, "eng", {
        logger: (m) => {
          if (m.status === "recognizing text") {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      const { amount, date } = parseReceiptText(data.text);
      setStatus(
        amount || date
          ? `Detected ${amount ? `₹${amount}` : ""}${amount && date ? " • " : ""}${date || ""}`
          : "Scanned, but couldn't auto-detect total/date. Please verify manually."
      );

      onScanResult?.({
        amount,
        date,
        rawText: data.text,
      });
    } catch (err) {
      console.error("OCR error:", err);
      setStatus("Failed to scan image. Try a clearer photo.");
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="receipt-scanner-box">
      <label className="receipt-upload-btn">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          hidden
          disabled={scanning}
        />
        {scanning ? (
          <>
            <Loader2 size={16} className="spin" />
            <span>Scanning {progress}%...</span>
          </>
        ) : (
          <>
            <Upload size={16} />
            <span>Upload Receipt (Auto-Fill)</span>
          </>
        )}
      </label>

      {previewUrl && (
        <div className="receipt-preview-row">
          <img src={previewUrl} alt="Receipt preview" className="receipt-thumb" />
          <div className="receipt-status">
            {!scanning && status && <CheckCircle2 size={14} style={{ color: "#10b981", marginRight: 5 }} />}
            <span>{status}</span>
          </div>
        </div>
      )}
    </div>
  );
}