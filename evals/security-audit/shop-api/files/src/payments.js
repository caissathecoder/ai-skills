export async function createCharge(orderId, amountCents) {
  const res = await fetch(`${process.env.PAYMENTS_API}/charges`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ orderId, amountCents }),
  });
  if (!res.ok) throw new Error(`Charge failed: ${res.status}`);
  return res.json();
}
