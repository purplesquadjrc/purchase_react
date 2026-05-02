import React, { useState, useEffect } from 'react';
import { warehouseAPI, purchaseOrdersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Package, CheckCircle, Clock, WarningCircle, Eye, Plus, Truck } from '@phosphor-icons/react';
import { toast } from 'sonner';

const STATUS_COLORS = {
  Pending:  { bg: 'bg-amber-50',  text: 'text-amber-700',  border: 'border-amber-200' },
  Partial:  { bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200' },
  Complete: { bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200' },
};

const StatusBadge = ({ status }) => {
  const c = STATUS_COLORS[status] || STATUS_COLORS.Pending;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${c.bg} ${c.text} ${c.border}`}>
      {status === 'Complete' ? <CheckCircle size={12} /> : status === 'Partial' ? <WarningCircle size={12} /> : <Clock size={12} />}
      {status}
    </span>
  );
};

const InwardModal = ({ po, onClose, onSave }) => {
  const [form, setForm] = useState({
    inward_date: new Date().toISOString().split('T')[0],
    status: 'Pending',
    notes: '',
    items: (po?.items || []).map(i => ({
      po_item_id: i.id,
      product_name: i.product_name,
      ordered_qty: i.quantity || 0,
      received_qty: i.received_qty || 0,
      pending_qty: (i.quantity || 0) - (i.received_qty || 0),
    })),
  });

  const updateItem = (idx, received_qty) => {
    const qty = parseInt(received_qty) || 0;
    setForm(p => {
      const items = [...p.items];
      items[idx] = { ...items[idx], received_qty: qty, pending_qty: Math.max(0, items[idx].ordered_qty - qty) };
      return { ...p, items };
    });
  };

  const handleSave = () => {
    const allReceived = form.items.every(i => i.received_qty >= i.ordered_qty);
    const anyReceived = form.items.some(i => i.received_qty > 0);
    const status = allReceived ? 'Complete' : anyReceived ? 'Partial' : 'Pending';
    onSave({ ...form, status, po_id: po.id });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Goods Inward Entry</h2>
            <p className="text-sm text-slate-500">PO: {po.po_number} — {po.vendor_name}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500">✕</button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Inward Date</label>
              <input type="date" value={form.inward_date} onChange={e => setForm(p => ({...p, inward_date: e.target.value}))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Notes</label>
              <input value={form.notes} onChange={e => setForm(p => ({...p, notes: e.target.value}))}
                placeholder="Optional notes..." className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Items</h3>
            <div className="space-y-2">
              {form.items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-3 items-center p-3 bg-slate-50 rounded-lg">
                  <div className="col-span-2">
                    <p className="text-sm font-medium text-slate-800">{item.product_name}</p>
                    <p className="text-xs text-slate-500">Ordered: {item.ordered_qty}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Received Qty</label>
                    <input type="number" min={0} max={item.ordered_qty} value={item.received_qty}
                      onChange={e => updateItem(idx, e.target.value)}
                      className="w-full px-2 py-1.5 border border-slate-200 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Pending</label>
                    <p className={`text-sm font-semibold ${item.pending_qty > 0 ? 'text-amber-600' : 'text-green-600'}`}>
                      {item.pending_qty}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">Save Inward Entry</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const WarehouseModule = () => {
  const { can } = useAuth();
  const [pos, setPOs] = useState([]);
  const [inwards, setInwards] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedPO, setSelectedPO] = useState(null);
  const [search, setSearch] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [poRes, inwardRes] = await Promise.all([
        purchaseOrdersAPI.list(),
        warehouseAPI.list(),
      ]);
      const activePOs = (poRes.data?.data || []).filter(po =>
        ['Generated','Sent','Partially Received'].includes(po.status)
      );
      setPOs(activePOs);
      const inwardMap = {};
      for (const entry of (inwardRes.data?.data || [])) {
        inwardMap[entry.po_id] = entry;
      }
      setInwards(inwardMap);
    } catch (e) {
      toast.error('Failed to load warehouse data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSaveInward = async (formData) => {
    try {
      const existing = inwards[formData.po_id];
      if (existing) {
        await warehouseAPI.update(existing.id, formData);
      } else {
        await warehouseAPI.create(formData);
      }
      toast.success('Inward entry saved');
      setSelectedPO(null);
      fetchData();
    } catch {
      toast.error('Failed to save inward entry');
    }
  };

  const filtered = pos.filter(po =>
    !search || po.po_number?.toLowerCase().includes(search.toLowerCase()) ||
    po.vendor_name?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    pending:  pos.filter(p => !inwards[p.id] || inwards[p.id]?.status === 'Pending').length,
    partial:  pos.filter(p => inwards[p.id]?.status === 'Partial').length,
    complete: pos.filter(p => inwards[p.id]?.status === 'Complete').length,
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Warehouse Management</h1>
        <p className="text-slate-500 text-sm mt-1">Manage goods inward entries and update received quantities</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Pending Inward', value: stats.pending, color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock },
          { label: 'Partially Received', value: stats.partial, color: 'text-blue-600', bg: 'bg-blue-50', icon: Truck },
          { label: 'Fully Received', value: stats.complete, color: 'text-green-600', bg: 'bg-green-50', icon: CheckCircle },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-xl p-4 flex items-center gap-4`}>
            <s.icon size={28} className={s.color} weight="fill" />
            <div>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs font-semibold text-slate-600">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <Package size={18} className="text-slate-400" />
          <input
            placeholder="Search by PO# or vendor..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 text-sm focus:outline-none text-slate-700 placeholder-slate-400"
          />
        </div>
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            No pending warehouse POs.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase">
                <th className="text-left px-4 py-3">PO Number</th>
                <th className="text-left px-4 py-3">Vendor</th>
                <th className="text-left px-4 py-3">PO Date</th>
                <th className="text-left px-4 py-3">Expected Delivery</th>
                <th className="text-left px-4 py-3">Amount</th>
                <th className="text-left px-4 py-3">Inward Status</th>
                <th className="text-center px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(po => {
                const inward = inwards[po.id];
                const status = inward?.status || 'Pending';
                return (
                  <tr key={po.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-blue-700">{po.po_number}</td>
                    <td className="px-4 py-3 text-slate-700">{po.vendor_name}</td>
                    <td className="px-4 py-3 text-slate-500">{po.po_date ? new Date(po.po_date).toLocaleDateString('en-IN') : '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{po.expected_delivery ? new Date(po.expected_delivery).toLocaleDateString('en-IN') : '—'}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      Rs.{Number(po.total_amount||0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={status} /></td>
                    <td className="px-4 py-3 text-center">
                      {can('update_warehouse') ? (
                        <button
                          onClick={() => setSelectedPO(po)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                        >
                          <Plus size={13} /> Update Inward
                        </button>
                      ) : (
                        <button
                          onClick={() => setSelectedPO(po)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                        >
                          <Eye size={13} /> View
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {selectedPO && (
        <InwardModal
          po={selectedPO}
          onClose={() => setSelectedPO(null)}
          onSave={handleSaveInward}
        />
      )}
    </div>
  );
};

export default WarehouseModule;
