import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { extractOrderFromMessage } from "./ai.server";

export const extractOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ message: z.string().trim().min(3).max(4000) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: products } = await context.supabase.from("products").select("id, name, price");
    return extractOrderFromMessage(data.message, products ?? []);
  });
