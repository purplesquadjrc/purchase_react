import React, { useState, useEffect } from 'react';
import { poHistoryAPI } from '../services/api';
import { ClockCounterClockwise, FileText, Truck, Wallet, CheckCircle, WarningCircle } from '@phosphor-icons/react';
import { toast } from 'sonner';

const EVENT_STYLES = {
  'PO Created':            { bg: 'bg-blue-50',   text: 'text-blue-700',   icon: FileText },
  'Vendor Status Updated': { bg: 'bg-purple-50', text: 'text-purple-700', icon: CheckCircle },
  'Warehouse Status Updated': { bg: 'bg-cyan-50', text: 'text-cyan-700',  icon: Truck },
  'Goods Inward':          { bg: 'bg-teal-50',   text: 'text-teal-700',   icon: Truck },
  'Payment Updated':       { bg: 'bg-green-50',  text: 'text-green-700',  icon: Wallet },
  'default':               { bg: 'bg-slate-50',  text: 'text-slate-700',  icon: ClockCounterClockwise },
};

const getStyle = (eventType) => EVENT_STYLES[eventType] || EVENT_STYLES['default'];

export const POHistory = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await poHistoryAPI.list(200);
        setEvents(res.data?.data || []);
      } catch {
        toast.error('Failed to load PO history');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = events.filter(e =>
    !search ||
    e.po_number?.toLowerCase().includes(search.toLowerCase()) ||
    e.event_type?.toLowerCase().includes(search.toLowerCase()) ||
    e.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">PO History</h1>
        <p className="text-slate-500 text-sm mt-1">Complete audit trail for all purchase orders</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <ClockCounterClockwise size={18} className="text-slate-400" />
          <input
            placeholder="Search by PO#, event type, or description..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 text-sm focus:outline-none text-slate-700 placeholder-slate-400"
          />
          <span className="text-xs text-slate-400 font-medium">{filtered.length} events</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading history…</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <ClockCounterClockwise size={40} className="text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">
              {search ? 'No events match your search.' : 'No PO history yet. Events will appear here as you create and update purchase orders.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filtered.map((event, idx) => {
              const style = getStyle(event.event_type);
              const Icon = style.icon;
              return (
                <div key={event.id || idx} className="flex items-start gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${style.bg}`}>
                    <Icon size={16} className={style.text} weight="fill" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs font-bold uppercase tracking-wide ${style.text}`}>{event.event_type}</span>
                      {event.po_number && (
                        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          {event.po_number}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 mt-0.5">{event.description || '—'}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      {event.performed_by_name && <span>by {event.performed_by_name}</span>}
                      {event.vendor_name && <span>· {event.vendor_name}</span>}
                      {event.total_amount && (
                        <span>· Rs.{Number(event.total_amount).toLocaleString('en-IN')}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 whitespace-nowrap flex-shrink-0">
                    {event.created_at ? new Date(event.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default POHistory;
