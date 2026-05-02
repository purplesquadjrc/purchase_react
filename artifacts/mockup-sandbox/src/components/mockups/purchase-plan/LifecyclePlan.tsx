const LIFECYCLE = [
  {
    phase: "1",
    title: "Purchase Request",
    icon: "🛒",
    color: "bg-blue-600",
    border: "border-blue-200",
    bg: "bg-blue-50",
    status: "built",
    items: [
      { label: "Create PR with items, vendor, billing/shipping", done: true },
      { label: "Draft / Save per row", done: true },
      { label: "Merge, Split, Load to Generator", done: true },
      { label: "PR Preview (PO-style document)", done: true },
      { label: "Edit PR", done: true },
    ],
  },
  {
    phase: "2",
    title: "Purchase Order",
    icon: "📄",
    color: "bg-indigo-600",
    border: "border-indigo-200",
    bg: "bg-indigo-50",
    status: "built",
    items: [
      { label: "Convert PR → PO (one PO per vendor group)", done: true },
      { label: "PO document view & print", done: true },
      { label: "Send PO to Vendor / Accounts / Warehouse", done: true },
      { label: "Status tabs (Draft, Generated, Sent, Partial, Complete)", done: true },
      { label: "Merge & Send POs", done: true },
    ],
  },
  {
    phase: "3",
    title: "Purchase Tracker (NEW)",
    icon: "📋",
    color: "bg-teal-600",
    border: "border-teal-200",
    bg: "bg-teal-50",
    status: "planned",
    items: [
      { label: "Common view for Purchase / Warehouse / Accounts", done: false },
      { label: "Vendor Acknowledge status per PO", done: false },
      { label: "Shipping status from Vendor", done: false },
      { label: "Warehouse GRN status (Pending → Partial → Complete)", done: false },
      { label: "Accounts payment status (Advance → Partial → Complete)", done: false },
    ],
  },
  {
    phase: "4",
    title: "Goods Receipt Note (Inside Tracker)",
    icon: "🏭",
    color: "bg-green-600",
    border: "border-green-200",
    bg: "bg-green-50",
    status: "planned",
    items: [
      { label: "Warehouse team: record received qty per PO line", done: false },
      { label: "Record damaged qty → auto-calculate accepted qty", done: false },
      { label: "Update PO line status (Partial / Complete)", done: false },
      { label: "GRN document with signature field", done: false },
      { label: "Support multiple GRN entries per PO (partial shipments)", done: false },
    ],
  },
  {
    phase: "5",
    title: "Vendor Invoice & 3-Way Match (Inside Tracker)",
    icon: "🧾",
    color: "bg-purple-600",
    border: "border-purple-200",
    bg: "bg-purple-50",
    status: "planned",
    items: [
      { label: "Accounts team: enter vendor invoice number & amount", done: false },
      { label: "3-way match: PO qty × GRN accepted qty × Invoice amount", done: false },
      { label: "Discrepancy flag — Hold / Verified", done: false },
      { label: "E-Way Bill / GSTIN capture", done: false },
    ],
  },
  {
    phase: "6",
    title: "Payment (Inside Tracker)",
    icon: "💰",
    color: "bg-amber-600",
    border: "border-amber-200",
    bg: "bg-amber-50",
    status: "planned",
    items: [
      { label: "Advance payment recording", done: false },
      { label: "Partial payment with balance tracking", done: false },
      { label: "Final payment → mark PO Complete", done: false },
      { label: "Payment mode: Cash / Cheque / NEFT / UPI", done: false },
      { label: "Payment voucher document", done: false },
    ],
  },
];

const StatusBadge = ({ status }: { status: string }) =>
  status === "built" ? (
    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold border border-emerald-200">
      ✓ Built
    </span>
  ) : (
    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-semibold border border-amber-200">
      Planned
    </span>
  );

export function LifecyclePlan() {
  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-slate-900 mb-1" style={{ fontFamily: "Chivo, sans-serif" }}>
          Purchase Module Lifecycle
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          End-to-end purchase lifecycle — what's built and what's needed next.
        </p>

        <div className="relative">
          {/* Timeline spine */}
          <div className="absolute left-[27px] top-10 bottom-4 w-0.5 bg-slate-200 z-0" />

          <div className="space-y-5">
            {LIFECYCLE.map((phase) => (
              <div key={phase.phase} className="relative flex gap-4 z-10">
                {/* Phase dot */}
                <div className={`flex-shrink-0 w-14 h-14 rounded-2xl ${phase.color} flex flex-col items-center justify-center text-white shadow-md`}>
                  <span className="text-lg leading-none">{phase.icon}</span>
                  <span className="text-xs font-bold mt-0.5">P{phase.phase}</span>
                </div>

                {/* Card */}
                <div className={`flex-1 bg-white border ${phase.border} rounded-xl p-4 shadow-sm`}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-900">{phase.title}</h3>
                    <StatusBadge status={phase.status} />
                  </div>
                  <ul className="space-y-1.5">
                    {phase.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                        <span className={`mt-0.5 w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold ${
                          item.done
                            ? "bg-emerald-500 text-white"
                            : `${phase.bg} border ${phase.border} text-slate-400`
                        }`}>
                          {item.done ? "✓" : "○"}
                        </span>
                        <span className={item.done ? "text-slate-500 line-through opacity-60" : "text-slate-700"}>
                          {item.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
