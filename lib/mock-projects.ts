export interface MockProject {
  id: string;
  name: string;
  slug: string;
}

export const MOCK_PROJECTS: MockProject[] = [
  { id: "proj-1", name: "Checkout Platform", slug: "checkout-platform" },
  { id: "proj-2", name: "Realtime Chat Infra", slug: "realtime-chat-infra" },
  { id: "proj-3", name: "Internal Analytics", slug: "internal-analytics" },
];

export const MOCK_SHARED_PROJECTS: MockProject[] = [
  { id: "proj-4", name: "Mobile Backend", slug: "mobile-backend" },
  { id: "proj-5", name: "Payment Gateway v2", slug: "payment-gateway-v2" },
];
