import { connection } from "next/server";

// Everything is in layout.tsx. connection() makes the route dynamic: a card on screen then costs two small requests
// (a static route costs five), and nothing is stored on the server per product.
export default async function ProductPage() {
  await connection();
  return null;
}
