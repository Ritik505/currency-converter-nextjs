"use client";
import React, { useEffect, useState, useCallback } from "react";
import { CustomSelect } from "./CustomSelect";

const countryList: Record<string, string> = {
  AED: "AE", AFN: "AF", XCD: "AG", ALL: "AL", AMD: "AM", ANG: "AN", AOA: "AO",
  AQD: "AQ", ARS: "AR", AUD: "AU", AZN: "AZ", BAM: "BA", BBD: "BB", BDT: "BD",
  XOF: "BE", BGN: "BG", BHD: "BH", BIF: "BI", BMD: "BM", BND: "BN", BOB: "BO",
  BRL: "BR", BSD: "BS", NOK: "BV", BWP: "BW", BYR: "BY", BZD: "BZ", CAD: "CA",
  CDF: "CD", XAF: "CF", CHF: "CH", CLP: "CL", CNY: "CN", COP: "CO", CRC: "CR",
  CUP: "CU", CVE: "CV", CYP: "CY", CZK: "CZ", DJF: "DJ", DKK: "DK", DOP: "DO",
  DZD: "DZ", ECS: "EC", EEK: "EE", EGP: "EG", ETB: "ET", EUR: "FR", FJD: "FJ",
  FKP: "FK", GBP: "GB", GEL: "GE", GGP: "GG", GHS: "GH", GIP: "GI", GMD: "GM",
  GNF: "GN", GTQ: "GT", GYD: "GY", HKD: "HK", HNL: "HN", HRK: "HR", HTG: "HT",
  HUF: "HU", IDR: "ID", ILS: "IL", INR: "IN", IQD: "IQ", IRR: "IR", ISK: "IS",
  JMD: "JM", JOD: "JO", JPY: "JP", KES: "KE", KGS: "KG", KHR: "KH", KMF: "KM",
  KPW: "KP", KRW: "KR", KWD: "KW", KYD: "KY", KZT: "KZ", LAK: "LA", LBP: "LB",
  LKR: "LK", LRD: "LR", LSL: "LS", LTL: "LT", LVL: "LV", LYD: "LY", MAD: "MA",
  MDL: "MD", MGA: "MG", MKD: "MK", MMK: "MM", MNT: "MN", MOP: "MO", MRO: "MR",
  MTL: "MT", MUR: "MU", MVR: "MV", MWK: "MW", MXN: "MX", MYR: "MY", MZN: "MZ",
  NAD: "NA", XPF: "NC", NGN: "NG", NIO: "NI", NPR: "NP", NZD: "NZ", OMR: "OM",
  PAB: "PA", PEN: "PE", PGK: "PG", PHP: "PH", PKR: "PK", PLN: "PL", PYG: "PY",
  QAR: "QA", RON: "RO", RSD: "RS", RUB: "RU", RWF: "RW", SAR: "SA", SBD: "SB",
  SCR: "SC", SDG: "SD", SEK: "SE", SGD: "SG", SKK: "SK", SLL: "SL", SOS: "SO",
  SRD: "SR", STD: "ST", SVC: "SV", SYP: "SY", SZL: "SZ", THB: "TH", TJS: "TJ",
  TMT: "TM", TND: "TN", TOP: "TO", TRY: "TR", TTD: "TT", TWD: "TW", TZS: "TZ",
  UAH: "UA", UGX: "UG", USD: "US", UYU: "UY", UZS: "UZ", VEF: "VE", VND: "VN",
  VUV: "VU", YER: "YE", ZAR: "ZA", ZMK: "ZM", ZWD: "ZW",
};

const DEFAULT_FROM = "USD";
const DEFAULT_TO = "INR";

interface ExchangeApiResponse {
  result: string;
  conversion_rates: Record<string, number>;
  "error-type"?: string;
}

export default function Home() {
  const [amount, setAmount] = useState<string>("1");
  const [from, setFrom] = useState<string>(DEFAULT_FROM);
  const [to, setTo] = useState<string>(DEFAULT_TO);
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const API_KEY = process.env.NEXT_PUBLIC_EXCHANGE_API_KEY;

  const fetchRate = useCallback(async () => {
    let amtVal = parseFloat(amount);
    if (isNaN(amtVal) || amtVal < 1) {
      amtVal = 1;
      setAmount("1");
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const res = await fetch(
        `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/${from}`
      );

      if (!res.ok) throw new Error("Network response failed.");

      const data: ExchangeApiResponse = await res.json();

      if (data.result === "error") {
        throw new Error(data["error-type"] || "API error");
      }

      const rate = data.conversion_rates[to];

      if (!rate) {
        throw new Error(`Rate for ${to} not found.`);
      }

      const finalAmount = (amtVal * rate).toFixed(2);
      setResult(`${amtVal} ${from} = ${finalAmount} ${to}`);
    } catch (e: unknown) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("Unknown error occurred");
      }
    } finally {
      setLoading(false);
    }
  }, [amount, from, to, API_KEY]);

  useEffect(() => {
    fetchRate();
  }, [fetchRate]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    fetchRate();
  };

  const swapCurrencies = () => {
    setFrom(to);
    setTo(from);
  };

  const options = Object.entries(countryList).map(([code, country]) => ({
    code,
    country,
  }));

  return (
    <div className="min-h-screen flex items-center justify-center px-2 sm:px-0">
      <div className="w-full max-w-md bg-gray-900/70 p-6 sm:p-10 rounded-3xl border border-white/10 shadow-2xl backdrop-blur-xl">
        <h2 className="text-center text-3xl font-extrabold mb-8 text-gray-100">
          Currency Converter
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <p className="text-gray-300 mb-2 font-semibold">Enter Amount</p>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={loading}
              className="w-full h-12 px-4 rounded-xl bg-gray-700 text-white border border-gray-600"
            />
          </div>

          <div className="flex gap-4 mb-6">
            <CustomSelect
              options={options}
              value={from}
              onChange={setFrom}
              disabled={loading}
              label="From"
            />

            <CustomSelect
              options={options}
              value={to}
              onChange={setTo}
              disabled={loading}
              label="To"
            />
          </div>

          <div className="text-center mb-6 min-h-[40px]">
            {loading
              ? "Getting exchange rate..."
              : error
              ? `Error: ${error}`
              : result}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-blue-500 text-white font-bold"
          >
            Convert
          </button>
        </form>
      </div>
    </div>
  );
}
