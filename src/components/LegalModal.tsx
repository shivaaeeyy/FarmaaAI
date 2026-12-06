import React, { useState } from 'react';
import { CheckCircle2, FileText, Flag, Shield, X } from 'lucide-react';
import { useFarmaa } from '../context/FarmaaContext';

export const LegalModal: React.FC = () => {
  const {
    legalModalOpen,
    setLegalModalOpen,
    legalModalTab,
    setLegalModalTab,
    reportModalOpen,
    setReportModalOpen,
    authUser,
    updateUserProfile,
    authFetch,
  } = useFarmaa();

  const [reportCategory, setReportCategory] = useState('Disease Result');
  const [reportSubject, setReportSubject] = useState('');
  const [reportDesc, setReportDesc] = useState('');
  const [reportContact, setReportContact] = useState(authUser?.email || authUser?.phone || '');
  const [reportSentId, setReportSentId] = useState<string | null>(null);
  const [reportError, setReportError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportError('');
    setSubmitting(true);
    try {
      const resp = await authFetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: reportCategory,
          subject: reportSubject,
          description: reportDesc,
          contactLabel: reportContact || 'Farmer User',
        }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        setReportError(json.error || 'Failed to submit report.');
        return;
      }
      setReportSentId(json.id);
      setReportSubject('');
      setReportDesc('');
    } catch {
      setReportError('Network error while submitting report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {legalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white rounded-2xl border border-[#DDE5DA] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 border-b border-[#E4EBE1] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#14532D]" />
                <h3 className="font-display font-bold text-base text-[#142017]">
                  FARMAA.AI Privacy, Terms & Data Governance
                </h3>
              </div>
              <button
                onClick={() => setLegalModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#EDF3EC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pt-3 flex gap-2 border-b border-[#E4EBE1] bg-[#FAFBF9]">
              {[
                { id: 'privacy' as const, label: 'Privacy Policy (DPDP)' },
                { id: 'terms' as const, label: 'Terms & Disclaimers' },
                { id: 'consent' as const, label: 'Consent & Storage' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setLegalModalTab(tab.id)}
                  className={`px-3 py-2 text-xs font-bold border-b-2 transition cursor-pointer ${
                    legalModalTab === tab.id
                      ? 'border-[#14532D] text-[#14532D]'
                      : 'border-transparent text-[#5A6B5E] hover:text-[#142017]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs text-[#2C3E30] leading-relaxed">
              {legalModalTab === 'privacy' && (
                <>
                  <h4 className="font-display font-bold text-sm text-[#142017]">
                    Digital Personal Data Protection (DPDP Act, 2023) Notice
                  </h4>
                  <p>
                    FARMAA.AI collects only the minimum information necessary to deliver crop diagnostics, localized weather advisories, farm management logs, and optional cross-device account synchronization.
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>What we collect when signed in:</strong> Verified email or mobile number (for OTP authentication), optional full name, state/district/village, preferred language, farm plot metadata, and records you choose to save (crop scans, soil tests, transport estimates, orders).
                    </li>
                    <li>
                      <strong>Strict User Isolation:</strong> Your saved farming records are keyed to your unique authenticated account ID and are never shared with or visible to other farmers.
                    </li>
                    <li>
                      <strong>Your Rights:</strong> You may inspect, edit, export (JSON/CSV), withdraw optional consent, or permanently erase your entire account and associated data at any time in Profile & Settings.
                    </li>
                    <li>
                      <strong>No Unauthorized Selling of Data:</strong> Farmer data is never sold to third-party brokers.
                    </li>
                  </ul>
                </>
              )}

              {legalModalTab === 'terms' && (
                <>
                  <h4 className="font-display font-bold text-sm text-[#142017]">
                    Terms of Use & Agronomic Safety Disclaimer
                  </h4>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>Decision-Support Advisory:</strong> AI Crop Doctor predictions, severity estimates, and AI Assistant recommendations are decision-support tools. Always verify pesticide labels, CIBRC crop registration, dosage, and pre-harvest intervals with your local Krishi Vigyan Kendra (KVK) before spraying.
                    </li>
                    <li>
                      <strong>Reference Market & Scheme Data:</strong> Reference mandi prices and scheme summaries include source attribution; always verify live auction rates on e-NAM and official portal cut-off dates before transactions.
                    </li>
                    <li>
                      <strong>Marketplace & Transport:</strong> FARMAA.AI acts as a discovery and estimate logging platform connecting farmers with verified depots, FPO fleets, and commercial portals; confirm live inventory and dispatch terms directly with the seller or carrier.
                    </li>
                  </ul>
                </>
              )}

              {legalModalTab === 'consent' && (
                <>
                  <h4 className="font-display font-bold text-sm text-[#142017]">
                    Guest Mode vs. Registered Account Storage
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9]">
                      <div className="font-bold text-[#142017] mb-1">Guest Mode (No Login)</div>
                      <p>
                        Data is saved temporarily inside your browser&apos;s local storage. It does not sync across phones/devices and will be lost if you clear browser data.
                      </p>
                    </div>
                    <div className="p-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4]">
                      <div className="font-bold text-[#14532D] mb-1">Registered Account (OTP Verified)</div>
                      <p>
                        Records are stored securely in your isolated FARMAA.AI database workspace, accessible across devices with full export and deletion controls.
                      </p>
                    </div>
                  </div>
                  {authUser && (
                    <div className="p-3 rounded-xl border border-[#DDE5DA] space-y-2">
                      <div className="font-bold text-[#142017]">Manage Account Consent</div>
                      <label className="flex items-center justify-between cursor-pointer">
                        <span>Receive seasonal agri alerts & scheme deadline reminders</span>
                        <input
                          type="checkbox"
                          checked={authUser.consentMarketing}
                          onChange={(e) => updateUserProfile({ consentMarketing: e.target.checked })}
                          className="accent-[#15803D]"
                        />
                      </label>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[#E4EBE1] bg-[#FAFBF9] flex justify-end">
              <button
                onClick={() => setLegalModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Farmer Report / Complaint Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#DDE5DA] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#14532D] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flag className="w-4 h-4" />
                <h3 className="font-display font-bold text-sm">Report Issue or Feedback</h3>
              </div>
              <button
                onClick={() => {
                  setReportModalOpen(false);
                  setReportSentId(null);
                }}
                className="p-1 rounded hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={submitReport} className="p-5 space-y-3 text-xs">
              {reportSentId ? (
                <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-[#14532D] space-y-2">
                  <div className="font-bold flex items-center gap-1.5 text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Report Logged ({reportSentId})</span>
                  </div>
                  <p>Thank you. Our agritech support team will review your ticket in the Admin Portal.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setReportSentId(null);
                      setReportModalOpen(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#14532D] text-white font-semibold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block font-semibold text-[#142017] mb-1">Category</label>
                    <select
                      value={reportCategory}
                      onChange={(e) => setReportCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DDE5DA] bg-white"
                    >
                      <option>Disease Result</option>
                      <option>Marketplace Seller</option>
                      <option>Transport Issue</option>
                      <option>Scheme Info</option>
                      <option>App Bug</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#142017] mb-1">Subject</label>
                    <input
                      type="text"
                      value={reportSubject}
                      onChange={(e) => setReportSubject(e.target.value)}
                      placeholder="Brief summary of the issue"
                      className="w-full px-3 py-2 rounded-xl border border-[#DDE5DA]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#142017] mb-1">Details</label>
                    <textarea
                      rows={3}
                      value={reportDesc}
                      onChange={(e) => setReportDesc(e.target.value)}
                      placeholder="Describe what happened or what needs correction..."
                      className="w-full px-3 py-2 rounded-xl border border-[#DDE5DA]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#142017] mb-1">Contact (Optional)</label>
                    <input
                      type="text"
                      value={reportContact}
                      onChange={(e) => setReportContact(e.target.value)}
                      placeholder="Phone or email if you want follow-up"
                      className="w-full px-3 py-2 rounded-xl border border-[#DDE5DA]"
                    />
                  </div>
                  {reportError && (
                    <div className="p-2 rounded-lg bg-red-50 text-red-700">{reportError}</div>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-bold cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Submitting...' : 'Submit Report'}</span>
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
};
