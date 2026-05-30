import { deals } from "../data/deals";

export async function seedDeals() {
  const response = await fetch(`https://qkwomfxrmkawfycxgfci.supabase.co/functions/v1/make-server-665c8803/seed`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ deals }),
  });

  if (!response.ok) {
    throw new Error('Failed to seed deals');
  }

  return response.json();
}
