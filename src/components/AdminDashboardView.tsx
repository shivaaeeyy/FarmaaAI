import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Database,
  Download,
  Flag,
  KeyRound,
  Lock,
  LogOut,
  Newspaper,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Users,
} from 'lucide-react';
import { useFarmaa } from '../context/FarmaaContext';
import { AuditLogEntry, ComplaintReport } from '../types';

type AdminTab = 'overview' | 'users' | 'products' | 'schemes' | 'transport' | 'news' | 'reports' | 'audit';

export const AdminDashboardView: React.FC = () => {
  const { authUser, authFetch, setSessionFromLogin, logout, setActiveTab } = useFarmaa();

  const [bootstrapStatus, setBootstrapStatus] = useState<{ envConfigured: boolean; needsSetup: boolean } | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [schemesList, setSchemesList] = useState<any[]>([]);
  const [transportList, setTransportList] = useState<any[]>([]);
  const [newsList, setNewsList] = useState<any[]>([]);
  const [reportsList, setReportsList] = useState<ComplaintReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Quick Add Forms
  const [newProd, setNewProd] = useState({ name: '', category: 'Bio-Pesticide', activeIngredient: '', cheapestPrice: 220, highestPrice: 340, targetCrop: 'Tomato, Potato' });
  const [newScheme, setNewScheme] = useState({ schemeCode: '', name: '', category: 'Direct Income Support', stateScope: 'All India', benefitAmount: '', officialPortalUrl: 'https://agricoop.gov.in' });
  const [newTransport, setNewTransport] = useState({ name: '', providerType: 'Local Goods Carrier', baseFareInr: 450, ratePerKmInr: 24, phone: '+91-1800-180-1551' });
  const [newNews, setNewNews] = useState({ title: '', category: 'Government Notice', urgency: 'Standard', summary: '' });

  const isAdmin = authUser?.role === 'admin';

  useEffect(() => {
    if (!isAdmin) {
      fetch('/api/admin/bootstrap-status')
        .then((r) => r.json())
        .then((j) => setBootstrapStatus(j))
        .catch(() => {});
    }
  }, [isAdmin]);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [ov, us, pr, sc, tr, nw, rp, au] = await Promise.all([
        authFetch('/api/admin/overview').then((r) => r.json()),
        authFetch('/api/admin/users').then((r) => r.json()),
        authFetch('/api/admin/products').then((r) => r.json()),
        fetch('/api/government').then((r) => r.json()),
        fetch('/api/transport').then((r) => r.json()),
        fetch('/api/news').then((r) => r.json()),
        authFetch('/api/admin/reports').then((r) => r.json()),
        authFetch('/api/admin/audit-logs').then((r) => r.json()),
      ]);
      if (ov.metrics) setOverview(ov);
      if (Array.isArray(us.users)) setUsersList(us.users);
      if (Array.isArray(pr.products)) setProductsList(pr.products);
      if (Array.isArray(sc.schemes)) setSchemesList(sc.schemes);
      if (Array.isArray(tr.providers)) setTransportList(tr.providers);
      if (Array.isArray(nw.articles)) setNewsList(nw.articles);
      if (Array.isArray(rp.reports)) setReportsList(rp.reports);
      if (Array.isArray(au.logs)) setAuditLogs(au.logs);
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, authFetch]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcode.length < 8) {
      setAuthError('Passcode must be at least 8 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const resp = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ passcode }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        setAuthError(json.error || 'Setup failed.');
        return;
      }
      await setSessionFromLogin(json.user, json.sessionToken, false);
      setPasscode('');
      setConfirmPasscode('');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const resp = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ passcode }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        setAuthError(json.error || 'Invalid passcode.');
        return;
      }
      await setSessionFromLogin(json.user, json.sessionToken, false);
      setPasscode('');
    } finally {
      setAuthBusy(false);
    }
  };

  const downloadBackup = async () => {
    const resp = await authFetch('/api/admin/backup');
    if (!resp.ok) return;
    const data = await resp.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `farmaa-admin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto py-8">
        <div className="p-6 rounded-2xl bg-white border border-[#DDE5DA] shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#14532D] text-white flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-lg text-[#142017]">
                Protected Admin Portal
              </h1>
              <p className="text-xs text-[#5A6B5E]">
                Role-based access control (RBAC) · Authorized administrators only
              </p>
            </div>
          </div>

          {bootstrapStatus?.needsSetup ? (
            <form onSubmit={handleBootstrap} className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-[#14532D]">
                First-run setup: Set an Administrator Passcode (min 8 characters) to initialize protected RBAC access.
              </div>
              <input
                type="password"
                placeholder="New Admin Passcode (8+ chars)"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDE5DA]"
                required
              />
              <input
                type="password"
                placeholder="Confirm Admin Passcode"
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDE5DA]"
                required
              />
              {authError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700">
                  {authError}
                </div>
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-bold cursor-pointer"
              >
                {authBusy ? 'Initializing...' : 'Initialize Admin Passcode & Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#142017] mb-1">
                  Administrator Passcode
                </label>
                <input
                  type="password"
                  placeholder="Enter admin passcode"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDE5DA]"
                  required
                />
              </div>
              {authError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700">
                  {authError}
                </div>
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-bold cursor-pointer flex items-center justify-center gap-1.5"
              >
                <KeyRound className="w-4 h-4" />
                <span>{authBusy ? 'Verifying...' : 'Unlock Admin Dashboard'}</span>
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="w-full py-2 rounded-xl border border-[#DDE5DA] text-xs font-semibold text-[#445648] hover:bg-[#FAFBF9] cursor-pointer"
          >
            Back to Farmer Platform
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Admin Top Banner */}
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-[#15803D] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>FARMAA.AI Operations & Governance Console (RBAC Verified)</span>
          </div>
          <h1 className="font-display font-extrabold text-xl text-[#142017] mt-1">
            Platform Administration & Content Management
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={loadAdminData}
            className="px-3 py-2 rounded-xl border border-[#DDE5DA] hover:bg-[#EDF3EC] text-xs font-semibold cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={downloadBackup}
            className="px-3 py-2 rounded-xl bg-[#EDF3EC] hover:bg-[#DCE8DA] text-[#14532D] text-xs font-bold cursor-pointer flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>DB Backup JSON</span>
          </button>
          <button
            onClick={logout}
            className="px-3 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold cursor-pointer flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Exit Admin</span>
          </button>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
        {[
          { id: 'overview' as AdminTab, label: 'Overview & Health', icon: <Activity className="w-3.5 h-3.5" /> },
          { id: 'users' as AdminTab, label: `Users (${usersList.length})`, icon: <Users className="w-3.5 h-3.5" /> },
          { id: 'products' as AdminTab, label: `Products (${productsList.length})`, icon: <ShoppingBag className="w-3.5 h-3.5" /> },
          { id: 'schemes' as AdminTab, label: `Schemes (${schemesList.length})`, icon: <Building2 className="w-3.5 h-3.5" /> },
          { id: 'transport' as AdminTab, label: `Transport (${transportList.length})`, icon: <Truck className="w-3.5 h-3.5" /> },
          { id: 'news' as AdminTab, label: `Content (${newsList.length})`, icon: <Newspaper className="w-3.5 h-3.5" /> },
          { id: 'reports' as AdminTab, label: `Reports (${reportsList.length})`, icon: <Flag className="w-3.5 h-3.5" /> },
          { id: 'audit' as AdminTab, label: 'Audit Logs', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              tab === item.id
                ? 'bg-[#14532D] text-white'
                : 'bg-white border border-[#DDE5DA] text-[#445648] hover:bg-[#EDF3EC]'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && overview && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white border border-[#DDE5DA]">
              <div className="text-xs text-[#5A6B5E]">Registered Farmers</div>
              <div className="text-2xl font-display font-extrabold text-[#14532D] mt-1 tabular-nums">
                {overview.metrics.farmersCount}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#DDE5DA]">
              <div className="text-xs text-[#5A6B5E]">Active Auth Sessions</div>
              <div className="text-2xl font-display font-extrabold text-[#142017] mt-1 tabular-nums">
                {overview.metrics.activeSessions}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#DDE5DA]">
              <div className="text-xs text-[#5A6B5E]">Catalog & Schemes</div>
              <div className="text-2xl font-display font-extrabold text-[#142017] mt-1 tabular-nums">
                {overview.metrics.productsCount} / {overview.metrics.schemesCount}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#DDE5DA]">
              <div className="text-xs text-[#5A6B5E]">Open Farmer Reports</div>
              <div className="text-2xl font-display font-extrabold text-[#B45309] mt-1 tabular-nums">
                {overview.metrics.openReportsCount}
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-3 text-xs">
            <div className="font-display font-bold text-sm text-[#142017] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#15803D]" />
              <span>System Infrastructure Health</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                <strong>Storage Engine:</strong> {overview.systemHealth.database}
              </div>
              <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                <strong>Gemini Vision/TTS:</strong>{' '}
                {overview.systemHealth.geminiConfigured ? 'Configured' : 'Missing Key'}
              </div>
              <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                <strong>External OTP Gateways:</strong>{' '}
                {overview.systemHealth.smtpConfigured || overview.systemHealth.smsConfigured
                  ? `SMTP=${overview.systemHealth.smtpConfigured} SMS=${overview.systemHealth.smsConfigured}`
                  : 'Local Sandbox Mode (Configure SMTP_*/SMS_* Secrets for live carrier delivery)'}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E4EBE1] text-[#5A6B5E] text-[11px] uppercase">
                <th className="py-2 px-3">User ID</th>
                <th className="py-2 px-3">Contact</th>
                <th className="py-2 px-3">Location & Lang</th>
                <th className="py-2 px-3">Role</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4EBE1]">
              {usersList.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 px-3 font-mono">{u.id}</td>
                  <td className="py-2.5 px-3">
                    <div>{u.email || u.phone || '—'}</div>
                    <div className="text-[11px] text-[#5A6B5E]">{u.full_name || 'Unnamed'}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    {u.district}, {u.state} ({u.preferred_language})
                  </td>
                  <td className="py-2.5 px-3 font-semibold uppercase">{u.role}</td>
                  <td className="py-2.5 px-3">
                    <span className={u.is_active ? 'text-[#15803D] font-bold' : 'text-red-700 font-bold'}>
                      {u.is_active ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {u.role !== 'admin' && (
                      <button
                        onClick={async () => {
                          await authFetch(`/api/admin/users/${encodeURIComponent(u.id)}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ is_active: !u.is_active }),
                          });
                          loadAdminData();
                        }}
                        className="px-2.5 py-1 rounded-lg border border-[#DDE5DA] hover:bg-[#EDF3EC] font-semibold cursor-pointer"
                      >
                        {u.is_active ? 'Suspend' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await authFetch('/api/admin/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newProd),
              });
              setNewProd({ ...newProd, name: '', activeIngredient: '' });
              loadAdminData();
            }}
            className="p-4 rounded-2xl bg-white border border-[#DDE5DA] grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs"
          >
            <input
              type="text"
              placeholder="Product Name"
              value={newProd.name}
              onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA] sm:col-span-2"
              required
            />
            <select
              value={newProd.category}
              onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA]"
            >
              <option>Fungicide</option>
              <option>Bio-Pesticide</option>
              <option>Fertilizer</option>
              <option>Pesticide</option>
              <option>Seeds</option>
              <option>Equipment</option>
            </select>
            <input
              type="text"
              placeholder="Active Ingredient"
              value={newProd.activeIngredient}
              onChange={(e) => setNewProd({ ...newProd, activeIngredient: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA]"
            />
            <input
              type="number"
              placeholder="Min Price Rs."
              value={newProd.cheapestPrice}
              onChange={(e) => setNewProd({ ...newProd, cheapestPrice: Number(e.target.value) })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA]"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-[#14532D] text-white font-bold cursor-pointer flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
          </form>

          <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-2 text-xs">
            {productsList.map((p) => (
              <div key={p.id} className="p-3 rounded-xl border border-[#E4EBE1] bg-[#FAFBF9] flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-[#142017]">{p.name} ({p.category})</div>
                  <div className="text-[#5A6B5E]">
                    {p.activeIngredient} · ₹{p.cheapestPrice}–₹{p.highestPrice} · Seller Verified: {String(p.verifiedSeller)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={async () => {
                      await authFetch(`/api/admin/products/${encodeURIComponent(p.id)}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ verifiedSeller: !p.verifiedSeller, isActive: p.isActive }),
                      });
                      loadAdminData();
                    }}
                    className="px-2.5 py-1 rounded-lg border border-[#DDE5DA] bg-white font-semibold cursor-pointer"
                  >
                    {p.verifiedSeller ? 'Unverify Seller' : 'Verify Seller'}
                  </button>
                  <button
                    onClick={async () => {
                      await authFetch(`/api/admin/products/${encodeURIComponent(p.id)}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ verifiedSeller: p.verifiedSeller, isActive: !p.isActive }),
                      });
                      loadAdminData();
                    }}
                    className="px-2.5 py-1 rounded-lg border border-[#DDE5DA] bg-white font-semibold cursor-pointer"
                  >
                    {p.isActive ? 'Hide' : 'Restore'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'schemes' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await authFetch('/api/admin/schemes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newScheme),
              });
              setNewScheme({ ...newScheme, schemeCode: '', name: '', benefitAmount: '' });
              loadAdminData();
            }}
            className="p-4 rounded-2xl bg-white border border-[#DDE5DA] grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs"
          >
            <input
              type="text"
              placeholder="Code (e.g. PM-KISAN)"
              value={newScheme.schemeCode}
              onChange={(e) => setNewScheme({ ...newScheme, schemeCode: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA]"
              required
            />
            <input
              type="text"
              placeholder="Official Scheme Name"
              value={newScheme.name}
              onChange={(e) => setNewScheme({ ...newScheme, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA] sm:col-span-2"
              required
            />
            <input
              type="text"
              placeholder="Benefit Summary"
              value={newScheme.benefitAmount}
              onChange={(e) => setNewScheme({ ...newScheme, benefitAmount: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA]"
            />
            <input
              type="text"
              placeholder="State Scope"
              value={newScheme.stateScope}
              onChange={(e) => setNewScheme({ ...newScheme, stateScope: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA]"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-[#14532D] text-white font-bold cursor-pointer"
            >
              Save Scheme
            </button>
          </form>

          <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-2 text-xs">
            {schemesList.map((s) => (
              <div key={s.id} className="p-3 rounded-xl border border-[#E4EBE1] bg-[#FAFBF9] flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-[#142017]">{s.schemeCode} — {s.name}</div>
                  <div className="text-[#5A6B5E]">{s.stateScope} · {s.benefitAmount}</div>
                </div>
                <button
                  onClick={async () => {
                    await authFetch(`/api/admin/schemes/${encodeURIComponent(s.id)}`, { method: 'DELETE' });
                    loadAdminData();
                  }}
                  className="px-2.5 py-1 rounded-lg border border-red-200 text-red-700 font-semibold cursor-pointer"
                >
                  Archive
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'transport' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await authFetch('/api/admin/transport', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newTransport),
              });
              setNewTransport({ ...newTransport, name: '' });
              loadAdminData();
            }}
            className="p-4 rounded-2xl bg-white border border-[#DDE5DA] grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs"
          >
            <input
              type="text"
              placeholder="Carrier / FPO Fleet Name"
              value={newTransport.name}
              onChange={(e) => setNewTransport({ ...newTransport, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA] sm:col-span-2"
              required
            />
            <input
              type="text"
              placeholder="Phone"
              value={newTransport.phone}
              onChange={(e) => setNewTransport({ ...newTransport, phone: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA]"
            />
            <input
              type="number"
              placeholder="Rs/km"
              value={newTransport.ratePerKmInr}
              onChange={(e) => setNewTransport({ ...newTransport, ratePerKmInr: Number(e.target.value) })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA]"
            />
            <button type="submit" className="px-3 py-2 rounded-xl bg-[#14532D] text-white font-bold cursor-pointer">
              Add Carrier
            </button>
          </form>

          <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-2 text-xs">
            {transportList.map((tr) => (
              <div key={tr.id} className="p-3 rounded-xl border border-[#E4EBE1] bg-[#FAFBF9] flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#142017]">{tr.name} ({tr.providerType})</div>
                  <div className="text-[#5A6B5E]">{tr.phone} · Base ₹{tr.baseFareInr} + ₹{tr.ratePerKmInr}/km</div>
                </div>
                <button
                  onClick={async () => {
                    await authFetch(`/api/admin/transport/${encodeURIComponent(tr.id)}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ isVerified: !tr.isVerified, isActive: true }),
                    });
                    loadAdminData();
                  }}
                  className="px-2.5 py-1 rounded-lg border border-[#DDE5DA] bg-white font-semibold cursor-pointer"
                >
                  {tr.isVerified === false ? 'Verify' : 'Verified ✓'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'news' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await authFetch('/api/admin/news', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newNews),
              });
              setNewNews({ ...newNews, title: '', summary: '' });
              loadAdminData();
            }}
            className="p-4 rounded-2xl bg-white border border-[#DDE5DA] grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs"
          >
            <input
              type="text"
              placeholder="Advisory / News Title"
              value={newNews.title}
              onChange={(e) => setNewNews({ ...newNews, title: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA] sm:col-span-2"
              required
            />
            <input
              type="text"
              placeholder="Short Summary"
              value={newNews.summary}
              onChange={(e) => setNewNews({ ...newNews, summary: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#DDE5DA]"
              required
            />
            <button type="submit" className="px-3 py-2 rounded-xl bg-[#14532D] text-white font-bold cursor-pointer">
              Publish Notice
            </button>
          </form>

          <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-2 text-xs">
            {newsList.map((art) => (
              <div key={art.id} className="p-3 rounded-xl border border-[#E4EBE1] bg-[#FAFBF9] flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-[#142017]">{art.title}</div>
                  <div className="text-[#5A6B5E]">{art.category} · {art.urgency} · {art.publishedAt}</div>
                </div>
                <button
                  onClick={async () => {
                    await authFetch(`/api/admin/news/${encodeURIComponent(art.id)}`, { method: 'DELETE' });
                    loadAdminData();
                  }}
                  className="px-2.5 py-1 rounded-lg border border-red-200 text-red-700 font-semibold cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-3 text-xs">
          {reportsList.length === 0 ? (
            <div className="text-[#5A6B5E] py-4 text-center">No farmer issue reports logged yet.</div>
          ) : (
            reportsList.map((rpt) => (
              <div key={rpt.id} className="p-3.5 rounded-xl border border-[#E4EBE1] bg-[#FAFBF9] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-[#142017]">
                    [{rpt.category}] {rpt.subject}
                  </div>
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white border border-[#DDE5DA]">
                    {rpt.status}
                  </span>
                </div>
                <p className="text-[#445648]">{rpt.description}</p>
                <div className="flex items-center justify-between text-[11px] text-[#5A6B5E]">
                  <span>From: {rpt.contactLabel} · {rpt.createdAt.slice(0, 16)}</span>
                  <div className="flex gap-1.5">
                    {(['In Review', 'Resolved'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={async () => {
                          await authFetch(`/api/admin/reports/${encodeURIComponent(rpt.id)}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ status: st, adminNotes: `Marked ${st}` }),
                          });
                          loadAdminData();
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#14532D] text-white font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3 inline mr-1" />
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'audit' && (
        <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E4EBE1] text-[#5A6B5E] text-[11px] uppercase">
                <th className="py-2 px-3">Timestamp</th>
                <th className="py-2 px-3">Actor</th>
                <th className="py-2 px-3">Action</th>
                <th className="py-2 px-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4EBE1]">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2 px-3 font-mono text-[11px] whitespace-nowrap">{log.createdAt.slice(0, 19)}</td>
                  <td className="py-2 px-3">{log.actorId} ({log.actorRole})</td>
                  <td className="py-2 px-3 font-bold text-[#14532D]">{log.action}</td>
                  <td className="py-2 px-3 text-[#445648]">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
