import { redirect } from 'next/navigation';

/** The checkout flow lives on /checkout; keep the old /payment bookmark working. */
export default function PaymentPage() {
  redirect('/checkout');
}
