import { json } from "@remix-run/node";
import { getCustomerScratchRewards } from "../models/scratch.server.js";
import { idOf, shopFromDest } from "../models/scratch-util.js";

export const loader = async ({ request }) => {
  const rawShop = request.headers.get("x-scratch-shop");
  const shop = shopFromDest(rawShop);
  const rawCustomerId = request.headers.get("x-scratch-customer");
  const customerId = idOf(rawCustomerId);
  if (process.env.SCRATCH_DEBUG === "true") {
    console.info("[scratch] internal rewards lookup", {
      shop,
      hasCustomerId: Boolean(customerId),
    });
  }
  const rewards = await getCustomerScratchRewards(shop, customerId);
  return json({ rewards });
};
