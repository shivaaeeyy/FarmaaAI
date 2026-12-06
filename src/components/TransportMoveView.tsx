import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  PhoneCall,
  Truck,
} from 'lucide-react';
import { TransportProvider, VehicleCategory } from '../types';
import { useFarmaa } from '../context/FarmaaContext';

const VEHICLES: Array<{ label: VehicleCategory; capacity: string }> = [
  { label: 'Tractor Trolley', capacity: '15 – 40 Quintals (Local)' },
  { label: 'Tata Ace Mini Truck', capacity: '7 – 10 Quintals' },
  { label: 'Small Pickup (Bolero / Dost)', capacity: '12 – 18 Quintals' },
  { label: 'LCV (Eicher 14ft)', capacity: '35 – 50 Quintals' },
  { label: 'Medium Truck (19ft)', capacity: '70 – 90 Quintals' },
  { label: 'Heavy Truck (10-Wheeler)', capacity: '140 – 180 Quintals' },
];

export const TransportMoveView: React.FC = () => {
  const { farmProfile, transportHistory, addTransportInquiry } = useFarmaa();
  const [providers, setProviders] = useState<TransportProvider[]>([]);
  const [disclaimer, setDisclaimer] = useState<string>('');

  const [pickupLocation, setPickupLocation] = useState<string>(
    `${farmProfile.villageOrCity}, ${farmProfile.district}, ${farmProfile.state}`
  );
  const [destination, setDestination] = useState<string>('Lasalgaon / District APMC Mandi');
  const [destinationType, setDestinationType] = useState<
    'APMC Mandi' | 'Warehouse' | 'Cold Storage' | 'Direct Buyer'
  >('APMC Mandi');
  const [cropGoods, setCropGoods] = useState<string>(farmProfile.primaryCrops[0] || 'Tomato Crates');
  const [weightQuintals, setWeightQuintals] = useState<number>(15);
  const [distanceKm, setDistanceKm] = useState<number>(32);
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>(
    'Small Pickup (Bolero / Dost)'
  );
  const [needLoading, setNeedLoading] = useState<boolean>(true);
  const [loggedSuccess, setLoggedSuccess] = useState<string>('');

  useEffect(() => {
    fetch('/api/transport')
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json.providers)) setProviders(json.providers);
        if (json.disclaimer) setDisclaimer(json.disclaimer);
      })
      .catch(() => {});
  }, []);

  const handleUseGpsPickup = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setPickupLocation(
        `GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}) — ${farmProfile.district}`
      );
    });
  };

  const matchingProviders = providers.filter((p) =>
    p.vehicleCategories.includes(vehicleCategory)
  );
  const displayProviders = matchingProviders.length > 0 ? matchingProviders : providers;

  const calcEstimate = (p: TransportProvider) => {
    const loadFee = needLoading ? p.loadingChargeInr : 0;
    const weightFactor = weightQuintals > 40 ? 1.25 : 1.0;
    return Math.round((p.baseFareInr + distanceKm * p.ratePerKmInr) * weightFactor + loadFee);
  };

  const handleLogInquiry = (provider: TransportProvider) => {
    const cost = calcEstimate(provider);
    addTransportInquiry({
      id: `MOVE-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      pickupLocation,
      destination,
      destinationType,
      cropGoods,
      weightQuintals,
      distanceKm,
      vehicleCategory,
      needLoadingUnloading: needLoading,
      estimatedCostInr: cost,
      providerName: provider.name,
      providerPhone: provider.phone,
      status: 'Estimate Logged',
    });
    setLoggedSuccess(
      `Saved transport estimate with ${provider.name} (₹${cost.toLocaleString()}). Call or WhatsApp the carrier directly to confirm dispatch.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-2">
        <div className="text-xs font-semibold text-[#B45309] flex items-center gap-1.5">
          <Truck className="w-4 h-4" />
          <span>FARMAA MOVE · Agricultural Goods Transport & Logistics Directory</span>
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#142017] mt-1">
          Farm-to-Mandi, Warehouse & Cold Storage Carrier Estimator
        </h1>
        <p className="text-xs text-[#445648]">
          {disclaimer ||
            'Compare FPO fleets and local commercial goods carriers, calculate trip costs, and contact drivers directly by phone or WhatsApp.'}
        </p>
        <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] text-[11px] text-[#445648] flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Logistics Transparency:</strong> Passenger ride-hailing apps (like Rapido/Uber Auto) do not offer open goods-truck APIs; use verified FPO fleets below or commercial portals (e-NAM Logistics / Porter Goods) for freight dispatch.
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://enam.gov.in/web/logistics"
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1 rounded-lg border border-[#DDE5DA] bg-white hover:bg-[#EDF3EC] font-semibold text-[#14532D] inline-flex items-center gap-1"
            >
              <span>e-NAM Logistics</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://porter.in"
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1 rounded-lg border border-[#DDE5DA] bg-white hover:bg-[#EDF3EC] font-semibold text-[#142017] inline-flex items-center gap-1"
            >
              <span>Porter Goods</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Trip Estimator Form */}
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
        <h2 className="font-display font-bold text-base text-[#142017]">
          Route, Load & Vehicle Planner
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-[#5A6B5E] mb-1">
              Pickup Farm Location
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 text-[#142017]"
              />
              <button
                type="button"
                onClick={handleUseGpsPickup}
                title="Use GPS Coordinates"
                className="px-2.5 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] hover:bg-[#EDF3EC] text-[#15803D] cursor-pointer"
              >
                <MapPin className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#5A6B5E] mb-1">
              Destination Hub Type
            </label>
            <select
              value={destinationType}
              onChange={(e) => setDestinationType(e.target.value as any)}
              className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 text-[#142017]"
            >
              <option value="APMC Mandi">APMC Wholesale Mandi</option>
              <option value="Warehouse">Agri Warehouse / Godown</option>
              <option value="Cold Storage">Cold Storage Unit</option>
              <option value="Direct Buyer">Direct Buyer / Processor</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#5A6B5E] mb-1">
              Destination Name / City
            </label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 text-[#142017]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#5A6B5E] mb-1">
              Produce / Goods
            </label>
            <input
              type="text"
              value={cropGoods}
              onChange={(e) => setCropGoods(e.target.value)}
              className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 text-[#142017]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-[#5A6B5E] mb-1">
                Weight (Quintals)
              </label>
              <input
                type="number"
                min={1}
                value={weightQuintals}
                onChange={(e) => setWeightQuintals(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#5A6B5E] mb-1">
                Distance (km)
              </label>
              <input
                type="number"
                min={1}
                value={distanceKm}
                onChange={(e) => setDistanceKm(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 font-mono tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#5A6B5E] mb-1">
              Goods Vehicle Category
            </label>
            <select
              value={vehicleCategory}
              onChange={(e) => setVehicleCategory(e.target.value as VehicleCategory)}
              className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 text-[#142017]"
            >
              {VEHICLES.map((v) => (
                <option key={v.label} value={v.label}>
                  {v.label} ({v.capacity})
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#2C3E30] cursor-pointer">
          <input
            type="checkbox"
            checked={needLoading}
            onChange={(e) => setNeedLoading(e.target.checked)}
            className="accent-[#15803D]"
          />
          <span>Include loading & unloading labor helper estimate</span>
        </label>
      </div>

      {loggedSuccess && (
        <div className="p-3.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#14532D] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{loggedSuccess}</span>
        </div>
      )}

      {/* Carrier Comparison Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {displayProviders.map((prov) => {
          const est = calcEstimate(prov);
          return (
            <div
              key={prov.id}
              className="p-5 rounded-2xl bg-white border border-[#DDE5DA] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-semibold text-[#15803D]">
                      {prov.providerType} · ★ {prov.rating}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#142017] mt-0.5">
                      {prov.name}
                    </h3>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Estimated Fare</div>
                    <div className="font-display text-xl font-extrabold text-[#14532D] tabular-nums">
                      ₹{est.toLocaleString()}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#445648]">{prov.verifiedNote}</p>
                <div className="text-[11px] text-[#5A6B5E] font-mono tabular-nums">
                  Base ₹{prov.baseFareInr} + ₹{prov.ratePerKmInr}/km · Loading{' '}
                  {needLoading ? `₹${prov.loadingChargeInr}` : '₹0'}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E4EBE1] text-xs">
                <a
                  href={`tel:${prov.phone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-semibold"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call {prov.phone}</span>
                </a>

                {prov.whatsapp && (
                  <a
                    href={`https://wa.me/${prov.whatsapp}?text=${encodeURIComponent(
                      `Hello ${prov.name}, looking for ${vehicleCategory} from ${pickupLocation} to ${destination} (${distanceKm}km, ${weightQuintals} Qtl ${cropGoods}).`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] hover:bg-[#EDF3EC] text-[#14532D] font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                )}

                {prov.officialUrl && (
                  <a
                    href={prov.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[#DDE5DA] text-[#445648] hover:bg-[#EDF3EC] font-semibold"
                  >
                    <span>Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                <button
                  onClick={() => handleLogInquiry(prov)}
                  className="ml-auto px-3 py-2 rounded-xl border border-[#14532D] text-[#14532D] hover:bg-[#EDF3EC] font-semibold cursor-pointer"
                >
                  Save Estimate
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Saved Transport History */}
      {transportHistory.length > 0 && (
        <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-3">
          <h3 className="font-display font-bold text-base text-[#142017]">
            Saved Transport Estimates & Contact Logs
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E4EBE1] text-[#5A6B5E] text-[11px] uppercase">
                  <th className="py-2 px-3">Ref ID</th>
                  <th className="py-2 px-3">Route</th>
                  <th className="py-2 px-3">Cargo & Vehicle</th>
                  <th className="py-2 px-3">Provider</th>
                  <th className="py-2 px-3 text-right">Estimate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4EBE1]">
                {transportHistory.map((inq) => (
                  <tr key={inq.id}>
                    <td className="py-2 px-3 font-mono font-semibold text-[#142017]">{inq.id}</td>
                    <td className="py-2 px-3 text-[#445648]">
                      {inq.pickupLocation} → {inq.destination} ({inq.distanceKm} km)
                    </td>
                    <td className="py-2 px-3 text-[#445648]">
                      {inq.cropGoods} · {inq.weightQuintals} Qtl · {inq.vehicleCategory}
                    </td>
                    <td className="py-2 px-3 text-[#142017]">
                      {inq.providerName} ({inq.providerPhone})
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-[#14532D] tabular-nums">
                      ₹{inq.estimatedCostInr.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
