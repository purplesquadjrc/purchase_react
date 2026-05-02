import React, { useState, useMemo } from 'react';
import { useERP } from '../context/ERPContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Wallet, ArrowDown, ArrowUp, Scales } from '@phosphor-icons/react';

function computeAccountsStatus(schedule) {
  if (!schedule || schedule.length === 0) return 'Pending';
  if (schedule.every(s => s.paid)) return 'Complete';
  if (schedule.some(s => s.paid)) return 'Partial';
  return 'Pending';
}

const SummaryCard = ({ label, value, icon: Icon, color, bg }) => (
  <div
    className="bg-white rounded-xl p-5 border flex items-center gap-4"
    style={{ borderColor: '#E2E8F0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}
  >
    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: bg }}>
      <Icon size={22} weight="fill" style={{ color }} />
    </div>
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94A3B8' }}>{label}</p>
      <p className="text-xl font-bold mt-0.5" style={{ color: '#0F172A', fontFamily: 'Chivo, sans-serif' }}>
        ₹{Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
      </p>
    </div>
  </div>
);

export const VendorLedger = () => {
  const { data } = useERP();
  const [selectedVendorId, setSelectedVendorId] = useState(data.vendors[0]?.id || '');

  const ledger = useMemo(() => {
    if (!selectedVendorId) return { entries: [], totalPurchase: 0, totalPaid: 0, outstanding: 0 };

    const vendorPOs = (data.purchaseOrders || []).filter(
      po => po.vendorId === selectedVendorId && po.status !== 'Draft' && po.poNumber
    );

    const entries = [];
    let totalPurchase = 0;
    let totalPaid = 0;

    vendorPOs.forEach(po => {
      // Debit entry (PO raised)
      entries.push({
        date: po.poDate,
        ref: po.poNumber,
        description: `Purchase Order — ${(po.items || []).length} item(s)`,
        debit: po.totalAmount || 0,
        credit: 0
      });
      totalPurchase += po.totalAmount || 0;

      // Credit entries — payments from tracker payment schedule
      const accounts = data.trackerEntries?.[po.id]?.accounts || {};
      const schedule = accounts.paymentSchedule || [];
      schedule.forEach(slot => {
        if (slot.paid && parseFloat(slot.amount || 0) > 0) {
          const amt = parseFloat(slot.amount);
          entries.push({
            date: slot.paidAt || slot.dueDate || po.poDate,
            ref: po.poNumber,
            description: `Payment — ${slot.label || 'Slot'}${accounts.paymentBy ? ` (by ${accounts.paymentBy})` : ''}`,
            debit: 0,
            credit: amt
          });
          totalPaid += amt;
        }
      });
    });

    entries.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    let running = 0;
    entries.forEach(e => {
      running += (e.debit - e.credit);
      e.balance = running;
    });

    return {
      entries,
      totalPurchase,
      totalPaid,
      outstanding: totalPurchase - totalPaid
    };
  }, [selectedVendorId, data.purchaseOrders, data.trackerEntries]);

  const selectedVendor = data.vendors.find(v => v.id === selectedVendorId);

  return (
    <div className="p-8 fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: '#0F172A', fontFamily: 'Chivo, sans-serif' }}>
          Vendor Ledger
        </h1>
        <p className="text-sm mt-1" style={{ color: '#64748B' }}>
          Track all transactions, payments, and outstanding balance per vendor.
        </p>
      </div>

      {/* Vendor Selector */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 mb-6 max-w-md" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <label className="text-xs font-bold uppercase tracking-widest text-slate-400 block mb-2">Select Vendor</label>
        <Select value={selectedVendorId} onValueChange={setSelectedVendorId}>
          <SelectTrigger data-testid="vendor-ledger-select"><SelectValue placeholder="Choose a vendor" /></SelectTrigger>
          <SelectContent>
            {data.vendors.map(v => (
              <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedVendor && (
          <div className="mt-3 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">{selectedVendor.contactPerson}</span> · {selectedVendor.email} · {selectedVendor.mobile}
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <SummaryCard label="Total Purchase" value={ledger.totalPurchase} icon={ArrowUp} color="#2563EB" bg="#EFF6FF" />
        <SummaryCard label="Total Paid" value={ledger.totalPaid} icon={ArrowDown} color="#15803D" bg="#F0FDF4" />
        <SummaryCard label="Outstanding Balance" value={ledger.outstanding} icon={Scales} color="#D97706" bg="#FFFBEB" />
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: '#E2E8F0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <div className="px-6 py-4 border-b" style={{ borderColor: '#F1F5F9' }}>
          <h2 className="text-base font-bold" style={{ color: '#0F172A', fontFamily: 'Chivo, sans-serif' }}>
            Transaction History
          </h2>
          <p className="text-xs mt-0.5" style={{ color: '#94A3B8' }}>
            {ledger.entries.length} entry(ies) · Date-wise debit/credit for {selectedVendor?.name || 'vendor'}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full" data-testid="vendor-ledger-table">
            <thead style={{ background: '#F8FAFC' }}>
              <tr>
                {['Date', 'PO Reference', 'Description', 'Debit (₹)', 'Credit (₹)', 'Balance (₹)'].map((h, i) => (
                  <th
                    key={h}
                    className={`text-xs font-semibold uppercase tracking-wider py-3 px-5 ${i >= 3 ? 'text-right' : 'text-left'}`}
                    style={{ color: '#94A3B8', letterSpacing: '0.08em', borderBottom: '1px solid #F1F5F9' }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ledger.entries.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: '#F1F5F9' }}>
                        <Wallet size={24} style={{ color: '#CBD5E1' }} />
                      </div>
                      <p className="text-sm font-medium" style={{ color: '#94A3B8' }}>No transactions yet</p>
                      <p className="text-xs" style={{ color: '#CBD5E1' }}>POs and payments for this vendor will appear here.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                ledger.entries.map((e, idx) => (
                  <tr
                    key={idx}
                    style={{ background: idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA', borderBottom: '1px solid #F8FAFC' }}
                  >
                    <td className="py-3 px-5 text-sm" style={{ color: '#374151' }}>{e.date || '—'}</td>
                    <td className="py-3 px-5 text-sm font-semibold" style={{ color: '#0F172A' }}>{e.ref}</td>
                    <td className="py-3 px-5 text-sm" style={{ color: '#475569' }}>{e.description}</td>
                    <td className="py-3 px-5 text-sm text-right" style={{ color: e.debit ? '#0F172A' : '#CBD5E1', fontWeight: e.debit ? 600 : 400 }}>
                      {e.debit ? `₹${e.debit.toLocaleString('en-IN', { maximumFractionDigits: 2 })}` : '—'}
                    </td>
                    <td className="py-3 px-5 text-sm text-right" style={{ color: e.credit ? '#15803D' : '#CBD5E1', fontWeight: e.credit ? 600 : 400 }}>
                      {e.credit ? `₹${e.credit.toLocaleString('en-IN', { maximumFractionDigits: 2 })}` : '—'}
                    </td>
                    <td className="py-3 px-5 text-sm text-right font-bold" style={{ color: e.balance > 0 ? '#D97706' : '#15803D' }}>
                      ₹{Math.abs(e.balance).toLocaleString('en-IN', { maximumFractionDigits: 2 })}{e.balance > 0 ? ' Dr' : e.balance < 0 ? ' Cr' : ''}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {ledger.entries.length > 0 && (
              <tfoot>
                <tr style={{ background: '#F8FAFC', borderTop: '2px solid #E2E8F0' }}>
                  <td colSpan="3" className="py-3 px-5 text-sm font-bold" style={{ color: '#0F172A' }}>Totals</td>
                  <td className="py-3 px-5 text-sm text-right font-bold" style={{ color: '#0F172A' }}>
                    ₹{ledger.totalPurchase.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-5 text-sm text-right font-bold" style={{ color: '#15803D' }}>
                    ₹{ledger.totalPaid.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-5 text-sm text-right font-bold" style={{ color: ledger.outstanding > 0 ? '#D97706' : '#15803D' }}>
                    ₹{Math.abs(ledger.outstanding).toLocaleString('en-IN', { maximumFractionDigits: 2 })}{ledger.outstanding > 0 ? ' Dr' : ledger.outstanding < 0 ? ' Cr' : ''}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};

export { computeAccountsStatus };
