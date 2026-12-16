import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import { getCustomerScratchRewards } from "../models/scratch.server";

export const loader = async ({ request }) => {
  try {
    const appProxy = await authenticate.public.appProxy(request);
    const params = new URL(request.url).searchParams;
    const shop = appProxy.session?.shop || params.get("shop") || "";
    const loggedInCustomerId =
      params.get("logged_in_customer_id") || "";
    if (!shop || !loggedInCustomerId) return json({ rewards: [] });
    const rewards = await getCustomerScratchRewards(shop, loggedInCustomerId);
    return json({ rewards });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("Scratch app-proxy rewards lookup failed", error);
    return json({ rewards: [], error: "server_error" }, { status: 500 });
  }
};
