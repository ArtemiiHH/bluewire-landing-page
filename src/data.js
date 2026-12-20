import { CreditCard, Globe, Repeat2, ShieldCheck } from "lucide-react";
export const products = [
  [
    "payments",
    "Online payments",
    "Accept payments from anywhere through a single integration.",
    CreditCard,
    ["Card and wallet checkout", "Local currency pricing", "Refund tracking"],
  ],
  [
    "payouts",
    "Global payouts",
    "Move money across borders without unnecessary complexity.",
    Globe,
    ["Scheduled transfers", "Currency conversion", "Payout tracking"],
  ],
  [
    "billing",
    "Recurring billing",
    "Automate subscriptions and build predictable revenue.",
    Repeat2,
    ["Flexible billing cycles", "Automatic retries", "Subscription invoices"],
  ],
  [
    "risk",
    "Risk management",
    "Protect your business with intelligent fraud detection.",
    ShieldCheck,
    ["Transaction screening", "Custom review rules", "Dispute monitoring"],
  ],
];
export const rows = [
  ["Online payment", "TX–08341", "$249.00", "Settled"],
  ["Subscription", "TX–08340", "$89.00", "Settled"],
  ["Online payment", "TX–08339", "$1,249.00", "Settled"],
  ["Global payout", "TX–08338", "$2,450.00", "Pending"],
];
export const request = `const payment = await bluewire.payments.create({
  amount: 24900,
  currency: "USD",
  method: "card"
});`;
export const response = JSON.stringify(
  { id: "pay_demo_08341", amount: 24900, currency: "USD", status: "succeeded" },
  null,
  2,
);
export const docs = {
  "Read documentation": [
    "Try a demo payment",
    "Choose JavaScript and copy the example to inspect the request. Select Run example to preview the JSON response. No account or API key is needed. This example runs locally and moves no money.",
  ],
  "View API reference": [
    "payments.create",
    "The demo accepts an amount in minor units (24900 represents $249.00), a three-letter currency code and a payment method. The response includes a demo ID and a simulated status.",
  ],
  About: [
    "About Bluewire",
    "Bluewire is a fictional payment platform designed by DesignMaxxing Studio. Explore the dashboard and developer console with simulated data.",
  ],
  Changelog: [
    "Demo release",
    "The first Bluewire prototype includes four product previews, interactive payment reports and a local JavaScript example.",
  ],
  "System status": [
    "Sandbox only",
    "The dashboard and console run locally. This concept has no live payment services.",
  ],
  "Get started": [
    "Explore Bluewire",
    "A portfolio concept by DesignMaxxing Studio. Choose a demo to explore. All data is simulated and no money changes hands.",
  ],
};
