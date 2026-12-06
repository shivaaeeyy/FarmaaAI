import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Heart,
  MessageSquarePlus,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { MarketplaceProduct } from '../types';
import { useFarmaa } from '../context/FarmaaContext';

export const MarketplaceView: React.FC = () => {
  const {
    marketplacePreFilter,
    setMarketplacePreFilter,
    wishlistIds,
    toggleWishlist,
    cart,
    addToCart,
    removeFromCart,
    orders,
    placeOrderInquiry,
  } = useFarmaa();

  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [attribution, setAttribution] = useState<string>(
    'Reference Agricultural Input Catalog & Official Subsidy Portals'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>(marketplacePreFilter || '');
  const [showCartDrawer, setShowCartDrawer] = useState<boolean>(false);
  const [deliveryMethod, setDeliveryMethod] = useState<'Depot Pickup' | 'Local Delivery Request'>(
    'Depot Pickup'
  );
  const [orderNotes, setOrderNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [reviewOpenId, setReviewOpenId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewCrop, setReviewCrop] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewMsg, setReviewMsg] = useState<string>('');

  useEffect(() => {
    if (marketplacePreFilter) {
      setSearchQuery(marketplacePreFilter);
      setMarketplacePreFilter('');
    }
  }, [marketplacePreFilter, setMarketplacePreFilter]);

  useEffect(() => {
    fetch('/api/marketplace')
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json.products)) setProducts(json.products);
        if (json.attribution) setAttribution(json.attribution);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', 'Fungicide', 'Bio-Pesticide', 'Fertilizer', 'Pesticide', 'Seeds', 'Equipment'];

  const filtered = products.filter((p) => {
    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.targetCrop.toLowerCase().includes(q) ||
      p.targetDiseaseOrPest.toLowerCase().includes(q) ||
      p.activeIngredient.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const cartTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4" />
            <span>Agricultural Inputs Marketplace & Subsidy Comparator</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#142017] mt-1">
            Seeds, Fertilizers, Crop Protection & Farm Equipment
          </h1>
          <p className="text-xs text-[#445648] mt-1">{attribution}</p>
        </div>

        <button
          onClick={() => setShowCartDrawer(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Saved List & Orders ({cart.reduce((s, c) => s + c.quantity, 0)})</span>
        </button>
      </div>

      {/* Category & Search Filters */}
      <div className="p-4 rounded-2xl bg-white border border-[#DDE5DA] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none w-full sm:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#14532D] text-white'
                  : 'bg-[#FAFBF9] border border-[#DDE5DA] text-[#445648] hover:bg-[#EDF3EC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#5A6B5E] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search crop, input, or active ingredient..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#FAFBF9] border border-[#DDE5DA] rounded-xl pl-9 pr-3 py-2 text-xs text-[#142017] focus:outline-none focus:border-[#15803D]"
          />
        </div>
      </div>

      {/* Products List */}
      {loading ? (
        <div className="p-8 rounded-2xl bg-white border border-[#DDE5DA] text-center text-xs text-[#5A6B5E]">
          Loading verified agricultural catalog...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white border border-[#DDE5DA] text-center space-y-2">
          <div className="font-bold text-sm text-[#142017]">No matching agricultural inputs found</div>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((product) => {
            const wished = wishlistIds.includes(product.id);
            return (
              <div
                key={product.id}
                className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 border-b border-[#E4EBE1] pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#15803D]">
                      <span>{product.category} · Target: {product.targetCrop}</span>
                      {(product as any).verifiedSeller !== false && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F0FDF4] border border-[#BBF7D0] text-[#14532D] text-[10px]">
                          <ShieldCheck className="w-3 h-3" />
                          Verified Catalog Entry
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#142017] mt-0.5">
                      {product.name}
                    </h2>
                    <p className="text-xs text-[#445648] mt-1">{product.description}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className={`p-2 rounded-lg border transition cursor-pointer ${
                        wished
                          ? 'bg-red-50 border-red-200 text-red-600'
                          : 'bg-[#FAFBF9] border-[#DDE5DA] text-[#5A6B5E] hover:text-[#142017]'
                      }`}
                      title="Save to Wishlist"
                    >
                      <Heart className={`w-4 h-4 ${wished ? 'fill-current' : ''}`} />
                    </button>
                    <div className="text-right">
                      <div className="text-[10px] text-[#5A6B5E] uppercase">Reference Range</div>
                      <div className="font-display font-extrabold text-base text-[#14532D] tabular-nums">
                        ₹{product.cheapestPrice} – ₹{product.highestPrice}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                    <span className="text-[#5A6B5E]">Active Spec:</span>{' '}
                    <strong className="text-[#142017]">{product.activeIngredient}</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                    <span className="text-[#5A6B5E]">Dosage Guide:</span>{' '}
                    <strong className="text-[#15803D]">{product.recommendedDosage}</strong>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#E4EBE1] text-[#5A6B5E] text-[11px] uppercase">
                        <th className="py-2 px-3">Verified Supplier / Portal</th>
                        <th className="py-2 px-3">Location / Mode</th>
                        <th className="py-2 px-3 text-right">Reference Price</th>
                        <th className="py-2 px-3">Status</th>
                        <th className="py-2 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4EBE1]">
                      {product.suppliers.map((sup) => (
                        <tr key={sup.supplierId} className="hover:bg-[#FAFBF9]">
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-[#142017]">
                              {sup.supplierName}
                              {sup.isCheapest && (
                                <span className="ml-2 text-[10px] text-[#15803D] font-bold">
                                  · Lowest Ref
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#5A6B5E]">
                              {sup.supplierType} · ★ {sup.sellerRating}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-[#445648]">
                            <div>{sup.storeLocation}</div>
                            <div className="text-[11px] text-[#5A6B5E]">{sup.estimatedDelivery}</div>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                            <div className="font-bold text-[#14532D] text-sm">₹{sup.finalPrice}</div>
                            {sup.governmentSubsidyPct > 0 && (
                              <div className="text-[10px] text-[#B45309]">
                                Up to {sup.governmentSubsidyPct}% DBT subsidy
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-[#445648]">{sup.availability}</td>
                          <td className="py-2.5 px-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              {sup.officialLink && (
                                <a
                                  href={sup.officialLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DDE5DA] text-[#142017] hover:bg-[#EDF3EC] font-semibold"
                                >
                                  <span>Portal</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              <button
                                onClick={() => {
                                  addToCart({
                                    productId: product.id,
                                    productName: product.name,
                                    supplierId: sup.supplierId,
                                    supplierName: sup.supplierName,
                                    unitPrice: sup.finalPrice,
                                    quantity: 1,
                                  });
                                  setShowCartDrawer(true);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white font-semibold cursor-pointer"
                              >
                                Add to List
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {product.safetyNote && (
                  <div className="text-[11px] text-[#5A6B5E] bg-[#FAFBF9] px-3 py-2 rounded-lg border border-[#E4EBE1]">
                    <strong>Usage Note:</strong> {product.safetyNote}
                  </div>
                )}

                {/* Farmer Reviews & Feedback */}
                <div className="border-t border-[#E4EBE1] pt-3 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-[#142017] flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span>
                        Farmer Reviews ({Array.isArray((product as any).reviews) ? (product as any).reviews.length : 0})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReviewOpenId(reviewOpenId === product.id ? null : product.id)}
                      className="inline-flex items-center gap-1 text-[#15803D] font-semibold hover:underline cursor-pointer"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span>{reviewOpenId === product.id ? 'Close' : 'Write Review'}</span>
                    </button>
                  </div>

                  {reviewOpenId === product.id && (
                    <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#DDE5DA] space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <select
                          value={reviewRating}
                          onChange={(e) => setReviewRating(Number(e.target.value))}
                          className="px-2.5 py-1.5 rounded-lg border border-[#DDE5DA] bg-white"
                        >
                          <option value={5}>5 Stars — Effective & Clear Label</option>
                          <option value={4}>4 Stars — Good Quality</option>
                          <option value={3}>3 Stars — Average</option>
                          <option value={2}>2 Stars — Below Expectations</option>
                          <option value={1}>1 Star — Issue Found</option>
                        </select>
                        <input
                          type="text"
                          value={reviewCrop}
                          onChange={(e) => setReviewCrop(e.target.value)}
                          placeholder="Crop used on (e.g. Tomato)"
                          className="px-2.5 py-1.5 rounded-lg border border-[#DDE5DA] bg-white"
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share field feedback, dosage note, or dealer experience..."
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#DDE5DA] bg-white"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            const resp = await fetch(`/api/marketplace/${encodeURIComponent(product.id)}/reviews`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              credentials: 'include',
                              body: JSON.stringify({
                                rating: reviewRating,
                                cropUsed: reviewCrop || 'General Crop',
                                comment: reviewComment,
                              }),
                            });
                            const json = await resp.json();
                            if (resp.ok && json.product) {
                              setProducts((prev) =>
                                prev.map((item) => (item.id === product.id ? json.product : item))
                              );
                              setReviewComment('');
                              setReviewCrop('');
                              setReviewOpenId(null);
                              setReviewMsg('Review published.');
                              setTimeout(() => setReviewMsg(''), 2500);
                            } else {
                              setReviewMsg(json.error || 'Could not post review.');
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#14532D] text-white font-semibold cursor-pointer"
                        >
                          Post
                        </button>
                      </div>
                      {reviewMsg && <div className="text-[11px] text-[#15803D]">{reviewMsg}</div>}
                    </div>
                  )}

                  {Array.isArray((product as any).reviews) && (product as any).reviews.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {(product as any).reviews.slice(0, 2).map((rev: any) => (
                        <div key={rev.id} className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                          <div className="flex items-center justify-between text-[11px] font-semibold">
                            <span>{rev.authorLabel} · {rev.cropUsed}</span>
                            <span className="text-amber-600">★ {rev.rating}/5</span>
                          </div>
                          <p className="text-[11px] text-[#445648] mt-1">{rev.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order & Cart Drawer */}
      {showCartDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setShowCartDrawer(false)}
          />
          <div className="relative w-full max-w-md bg-white h-full border-l border-[#DDE5DA] p-5 flex flex-col z-10 overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-[#E4EBE1] pb-3">
              <h3 className="font-display font-bold text-base text-[#142017]">
                Input Request Cart & Order Tracking
              </h3>
              <button
                onClick={() => setShowCartDrawer(false)}
                className="p-1.5 rounded-lg hover:bg-[#EDF3EC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="text-xs text-[#5A6B5E] py-4">
                Your input request list is empty. Add items from the marketplace to estimate depot pickup cost or log a supplier inquiry.
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={`${item.productId}_${item.supplierId}`}
                    className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#142017] truncate">{item.productName}</div>
                      <div className="text-[#5A6B5E] truncate">{item.supplierName}</div>
                      <div className="font-mono font-semibold text-[#15803D] mt-0.5 tabular-nums">
                        ₹{item.unitPrice} × {item.quantity} = ₹{item.unitPrice * item.quantity}
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId, item.supplierId)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] space-y-2 text-xs">
                  <div className="flex justify-between font-bold text-[#14532D]">
                    <span>Estimated Total (Reference)</span>
                    <span className="font-mono tabular-nums">₹{cartTotal.toLocaleString()}</span>
                  </div>
                  <select
                    value={deliveryMethod}
                    onChange={(e) => setDeliveryMethod(e.target.value as any)}
                    className="w-full rounded-lg border border-[#DDE5DA] bg-white px-2.5 py-1.5"
                  >
                    <option value="Depot Pickup">Krishi Kendra / Depot Pickup</option>
                    <option value="Local Delivery Request">Local Dealer Delivery Inquiry</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Optional note (e.g. pickup date or Farmer ID ready)"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    className="w-full rounded-lg border border-[#DDE5DA] bg-white px-2.5 py-1.5"
                  />
                  <button
                    onClick={() => {
                      placeOrderInquiry(deliveryMethod, orderNotes);
                      setOrderNotes('');
                    }}
                    className="w-full py-2 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white font-semibold cursor-pointer"
                  >
                    Save Purchase Inquiry Log
                  </button>
                  <p className="text-[10px] text-[#445648]">
                    Note: Live e-commerce payment is not processed here; confirm stock and subsidy eligibility directly with the listed supplier or official portal.
                  </p>
                </div>
              </div>
            )}

            {/* Tracked Order Inquiries */}
            <div className="border-t border-[#E4EBE1] pt-4 space-y-2.5">
              <div className="text-xs font-bold text-[#142017] flex items-center gap-1.5">
                <PackageCheck className="w-4 h-4 text-[#15803D]" />
                <span>Saved Order Inquiries ({orders.length})</span>
              </div>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-bold text-[#142017]">
                    <span>{ord.id}</span>
                    <span className="text-[#15803D] inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {ord.status}
                    </span>
                  </div>
                  <div className="text-[#445648]">
                    {ord.items.length} item(s) · {ord.deliveryMethod} · ₹{ord.totalAmount.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
