import { json } from "@remix-run/node";
import { getCustomerScratchRewards } from "../models/scratch.server.js";
import { idOf, shopFromDest } from "../models/scratch-util.js";
import { isAuthorizedScratchInternalRequest } from "../models/scratch-internal-auth.server.js";

export const loader = async ({ request }) => {
  if (!(await isAuthorizedScratchInternalRequest(request))) {
    return json({ error: "Unauthorized" }, { status: 401 });
  }
  const shop = shopFromDest(request.headers.get("x-scratch-shop"));
  const customerId = idOf(request.headers.get("x-scratch-customer"));
  const rewards = await getCustomerScratchRewards(shop, customerId);
  return json({ rewards });
};
