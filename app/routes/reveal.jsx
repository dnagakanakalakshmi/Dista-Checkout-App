import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import { revealCard } from "../models/scratch.server";

async function readToken(request) {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = await request.json().catch(() => ({}));
    return body?.token;
  }
  const form = await request.formData().catch(() => null);
  return form?.get("token");
}

export const action = async ({ request }) => {
  try {
    const appProxy = await authenticate.public.appProxy(request);
    const params = new URL(request.url).searchParams;
    const shop = appProxy.session?.shop || params.get("shop") || "";
    const loggedInCustomerId =
      params.get("logged_in_customer_id") || "";
    const token = await readToken(request);
    return json(await revealCard(token, loggedInCustomerId, shop));
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("Scratch reveal failed", error);
    return json(
      { state: "error", error: "Could not reveal your card. Please retry." },
      { status: 500 },
    );
  }
};
