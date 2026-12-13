'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, MapPin, Truck, Star } from '@/lib/icons';
import { Accordion } from '@/components/ui/Accordion';
import { Button } from '@/components/ui/Button';
import { Rating } from '@/components/ui/Rating';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { ProductGallery } from '@/components/product/ProductGallery';
import { cx, inr } from '@/lib/format';
import { useCartStore } from '@/store/useCart';
import { useWishlistStore } from '@/store/useWishlist';
import { useAuthStore } from '@/store/useAuth';
import { toast } from '@/store/useToast';
import { reviewService } from '@/lib/services';
import type { Product } from '@/types';

export function ProductDetail({ product }: { product: Product }) {
  const router = useRouter();
  const [size, setSize] = useState(product.sizes[0]);
  const [color, setColor] = useState(product.colors[0]?.name ?? 'Default');
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pinResult, setPinResult] = useState<string | null>(null);

  const addToCart = useCartStore((state) => state.add);
  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const saved = useWishlistStore((state) => state.slugs.includes(product.slug));
  const user = useAuthStore((state) => state.user);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast('Please sign in to leave a review');
      return;
    }
    setReviewSubmitting(true);
    try {
      await reviewService.create(product.id, {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      toast('Thank you for your review!');
      setReviewRating(5);
      setReviewTitle('');
      setReviewComment('');
    } catch (err: any) {
      toast(err?.message || 'Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const discount = useMemo(
    () => Math.round(((product.mrp - product.price) / product.mrp) * 100),
    [product.mrp, product.price]
  );

  const line = {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    price: product.price,
    mrp: product.mrp,
    image: product.images[0],
    size,
    color,
  };

  const onAdd = () => {
    addToCart(line, qty);
    toast(`${product.name} added to bag`, { label: 'View bag', href: '/cart' });
  };

  const checkPincode = () => {
    if (!/^\d{6}$/.test(pincode)) {
      setPinResult('Enter a valid 6-digit pincode');
      return;
    }
    setPinResult('Delivery by Tue, 8 Sep · Free over ₹1499');
  };

  return (
    <div className="grid gap-10 md:grid-cols-12 md:gap-12">
      <div className="md:col-span-7">
        <ProductGallery product={product} />
      </div>

      <div className="md:col-span-5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{product.brand}</p>
        <h1 className="mt-3 font-display text-[clamp(30px,4vw,52px)] uppercase leading-[0.95]">
          {product.name}
        </h1>

        <div className="mt-4 flex items-center gap-4">
          <Rating value={product.rating} reviews={product.reviews} />
          <span className="text-[11px] uppercase tracking-[0.12em] text-muted">SKU: {product.id.toUpperCase()}</span>
        </div>

        <div className="mt-6 flex flex-wrap items-baseline gap-3">
          <span className="text-[26px] font-semibold">{inr(product.price)}</span>
          <span className="text-[14px] text-muted line-through">{inr(product.mrp)}</span>
          <span className="rounded-full bg-ink px-3 py-1 text-[11px] font-medium uppercase tracking-[0.1em] text-paper">
            {discount}% off
          </span>
        </div>
        <p className="ui-meta mt-2">Inclusive of all taxes · Pay on delivery available</p>

        {/* colours */}
        <div className="mt-8">
          <div className="flex items-baseline justify-between">
            <h2 className="ui-label">Colour</h2>
            <span className="text-[12px] text-muted">{color}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {product.colors.map((option) => {
              const active = option.name === color;
              return (
                <button
                  key={option.name}
                  type="button"
                  onClick={() => setColor(option.name)}
                  aria-pressed={active}
                  aria-label={`Colour ${option.name}`}
                  title={option.name}
                  className={cx(
                    'h-9 w-9 rounded-full border-2 transition-all duration-200',
                    active ? 'border-ink scale-110' : 'border-line hover:border-muted'
                  )}
                  style={{ backgroundColor: option.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* sizes */}
        <div className="mt-7">
          <div className="flex items-baseline justify-between">
            <h2 className="ui-label">Select Size</h2>
            <Link href="/help-center" className="text-[11px] uppercase tracking-[0.12em] text-muted underline underline-offset-4 hover:text-ink">
              Size guide
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.sizes.map((option) => {
              const active = option === size;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSize(option)}
                  aria-pressed={active}
                  className={cx(
                    'min-w-[54px] rounded-btn border px-4 py-2.5 text-[12px] font-medium uppercase tracking-[0.08em] transition-colors duration-200',
                    active
                      ? 'border-ink bg-ink text-paper'
                      : 'border-line bg-paper text-ink hover:border-ink hover:bg-mist'
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {/* qty */}
        <div className="mt-7 flex items-center gap-5">
          <h2 className="ui-label">Quantity</h2>
          <QuantityStepper value={qty} onChange={setQty} />
        </div>

        {/* actions */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={onAdd}>
            Add to Cart
          </Button>
          <Button
            size="lg"
            onClick={() => {
              addToCart(line, qty);
              router.push('/checkout');
            }}
          >
            Buy Now
          </Button>
          <button
            type="button"
            onClick={() => {
              toggleWishlist(product.slug);
              toast(saved ? 'Removed from wishlist' : 'Saved to wishlist');
            }}
            aria-pressed={saved}
            aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
            className={cx(
              'grid h-[52px] w-[52px] place-items-center rounded-btn border transition-colors duration-200',
              saved
                ? 'border-ink bg-ink text-paper'
                : 'border-line bg-paper hover:border-ink hover:bg-mist'
            )}
          >
            <Heart className={cx('h-5 w-5', saved && 'fill-current')} aria-hidden />
          </button>
        </div>

        {/* pincode */}
        <div className="mt-8 rounded-card bg-mist p-5">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4" aria-hidden />
            <h2 className="text-[12px] font-medium uppercase tracking-[0.12em]">Check delivery</h2>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="pincode">
              Delivery pincode
            </label>
            <input
              id="pincode"
              inputMode="numeric"
              maxLength={6}
              value={pincode}
              onChange={(event) => {
                setPincode(event.target.value.replace(/\D/g, ''));
                setPinResult(null);
              }}
              placeholder="Enter pincode"
              className="h-11 w-[160px] rounded-btn border border-line bg-paper px-4 text-[13px] focus:border-ink focus:outline-none"
            />
            <Button variant="secondary" onClick={checkPincode}>
              Check
            </Button>
          </div>
          {pinResult && (
            <p className="mt-3 flex items-center gap-2 text-[12px] text-muted" role="status">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              {pinResult}
            </p>
          )}
        </div>

        {/* accordions */}
        <Accordion
          className="mt-9"
          defaultOpen={0}
          items={[
            { title: 'Description', content: <p>{product.description}</p> },
            {
              title: 'Material & Care',
              content: (
                <ul className="space-y-1.5">
                  <li>Material: {product.material}</li>
                  <li>Fit: {product.fit}</li>
                  <li>Occasion: {product.occasion.join(', ')}</li>
                  <li>Country of origin: India</li>
                  {product.details.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              ),
            },
            {
              title: 'Shipping & Returns',
              content: (
                <div className="space-y-2">
                  <p>
                    Free standard shipping on orders above ₹1499. Below that, a flat ₹99 applies. Orders
                    dispatch within 24 hours and arrive in 3–6 working days.
                  </p>
                  <p>
                    Return or exchange within 14 days of delivery. Tags must be intact and the item unworn.
                    Refunds land back on the original payment method in 5–7 business days.
                  </p>
                </div>
              ),
            },
            {
              title: 'Customer Reviews',
              content: (
                <div className="space-y-4">
                  {user ? (
                    <form onSubmit={submitReview} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs uppercase tracking-[0.1em] text-muted">Your rating</span>
                        {[5, 4, 3, 2, 1].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setReviewRating(r)}
                            className={cx(
                              'text-yellow-400 hover:text-yellow-300 transition-colors',
                              reviewRating >= r ? 'text-yellow-400' : 'text-muted'
                            )}
                            aria-label={`Rate ${r} stars`}
                          >
                            <Star className="h-5 w-5" fill={reviewRating >= r ? 'currentColor' : 'none'} stroke={reviewRating >= r ? 'currentColor' : 'currentColor'} strokeWidth={0} />
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="ui-label">Title</span>
                        <input
                          required
                          maxLength={80}
                          value={reviewTitle}
                          onChange={(e) => setReviewTitle(e.target.value)}
                          placeholder="Tell us about your experience"
                          className="h-11 rounded-btn border border-line bg-paper px-4 text-[13px]"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="ui-label">Comment</span>
                        <textarea
                          required
                          rows={4}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share your thoughts about this product"
                          className="rounded-btn border border-line bg-paper px-4 py-3 text-[13px]"
                        />
                      </div>
                      <Button type="submit" size="lg" disabled={reviewSubmitting}>
                        {reviewSubmitting ? 'Submitting…' : 'Submit Review'}
                      </Button>
                    </form>
                  ) : (
                    <div className="rounded-card bg-mist p-6 text-center">
                      <p className="ui-meta">Sign in to leave a review for this product.</p>
                      <Link href="/account" className="rounded-btn border border-ink bg-ink px-6 py-3 text-[12px] font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:bg-transparent hover:text-ink">
                        Sign in
                      </Link>
                    </div>
                  )}
                </div>
              ),
            },
          ]} />
      </div>
    </div>
  );
}
