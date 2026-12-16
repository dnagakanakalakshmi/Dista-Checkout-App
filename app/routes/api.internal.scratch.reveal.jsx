import { json } from "@remix-run/node";
import { revealCard } from "../models/scratch.server.js";
import { shopFromDest } from "../models/scratch-util.js";

export const action = async ({ request }) => {
  const body = await request.json().catch(() => ({}));
  const result = await revealCard(
    body?.token,
    request.headers.get("x-scratch-customer"),
    shopFromDest(request.headers.get("x-scratch-shop")),
  );
  return json(result);
};
