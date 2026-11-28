import { generateChatCompletion, GatewayError } from "@lovable.dev/ai-gateway";

export interface ExtractedOrder {
  customer_name: string | null;
  customer_phone: string | null;
  delivery_address: string | null;
  items: { product_name: string; quantity: number; product_id: string | null; unit_price: number | null }[];
  notes: string | null;
  missing: string[];
}

export type ExtractResult = { ok: true; order: ExtractedOrder } | { ok: false; error: string };

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["customer_name", "customer_phone", "delivery_address", "items", "notes", "missing"],
  properties: {
    customer_name: { type: ["string", "null"] },
    customer_phone: { type: ["string", "null"] },
    delivery_address: { type: ["string", "null"] },
    notes: { type: ["string", "null"] },
    missing: { type: "array", items: { type: "string" } },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["product_name", "quantity", "catalog_product_id"],
        properties: {
          product_name: { type: "string" },
          quantity: { type: "integer" },
          catalog_product_id: { type: ["string", "null"] },
        },
      },
    },
  },
};

export async function extractOrderFromMessage(
  message: string,
  products: { id: string; name: string; price: number }[],
): Promise<ExtractResult> {
  const catalog = products.map((p) => `- id=${p.id} name="${p.name}"`).join("\n") || "(empty catalog)";
  try {
    const res = await generateChatCompletion({
      model: "google/gemini-3.8-flash",
      messages: [
        {
          role: "system",
          content: `You extract order details from customer chat messages (WhatsApp/Instagram, any language). Return JSON.
Rules:
- Only use information explicitly stated in the message. NEVER invent names, phones, addresses, products or quantities.
- Use null for anything not stated. If a quantity is not stated for a product, use 1 and add "quantity for <product>" to missing.
- Match each product to the catalog below when it clearly refers to it and set catalog_product_id; otherwise null.
- "missing" lists, in plain English, details needed to fulfil the order that are absent (e.g. "customer name", "phone number", "delivery address").
- notes: special requests stated in the message, else null.
Catalog:
${catalog}`,
        },
        { role: "user", content: message },
      ],
      response_format: { type: "json_schema", json_schema: { name: "order", schema, strict: true } },
    });
    const content = res.choices?.[0]?.message?.content;
    if (typeof content !== "string") return { ok: false, error: "The AI returned no result. Please try again." };
    const raw = JSON.parse(content) as Omit<ExtractedOrder, "items"> & {
      items: { product_name: string; quantity: number; catalog_product_id: string | null }[];
    };
    const byId = new Map(products.map((p) => [p.id, p]));
    return {
      ok: true,
      order: {
        ...raw,
        items: raw.items.map((i) => {
          const match = i.catalog_product_id ? byId.get(i.catalog_product_id) : undefined;
          return {
            product_name: match?.name ?? i.product_name,
            quantity: Math.max(1, Math.round(i.quantity)),
            product_id: match?.id ?? null,
            unit_price: match ? Number(match.price) : null,
          };
        }),
      },
    };
  } catch (e) {
    console.error("extractOrder failed", e);
    if (e instanceof GatewayError && e.httpStatus === 429) return { ok: false, error: "Too many requests right now. Please wait a moment." };
    if (e instanceof GatewayError && e.httpStatus === 402) return { ok: false, error: "AI credits are used up for this workspace." };
    return { ok: false, error: "Couldn't read this message. Please try again." };
  }
}
