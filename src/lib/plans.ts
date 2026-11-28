// Subscription structure only; prices are placeholders until payments are connected.
export const PLANS = [
  { id: "free", name: "Free", tagline: "For getting started", priceLabel: "Free", featured: false, limits: { ordersPerMonth: 50, aiExtractions: 20 },
    features: ["Up to 50 orders / month", "20 AI extractions / month", "Products & customers", "Basic dashboard"] },
  { id: "starter", name: "Starter", tagline: "For growing sellers", priceLabel: "TBD", featured: true, limits: { ordersPerMonth: 500, aiExtractions: 300 },
    features: ["Up to 500 orders / month", "300 AI extractions / month", "Full analytics", "Stock alerts"] },
  { id: "pro", name: "Pro", tagline: "For busy businesses", priceLabel: "TBD", featured: false, limits: { ordersPerMonth: null, aiExtractions: null },
    features: ["Unlimited orders", "Unlimited AI extractions", "Priority support", "Team members (soon)"] },
] as const;
