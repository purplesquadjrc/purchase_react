import { useState } from "react";

const STATUS_TABS = [
  { key: "All", color: "bg-blue-600 text-white border-transparent", count: 3 },
  { key: "Pending", color: "bg-amber-500 text-white border-transparent", count: 1 },
  { key: "Partial", color: "bg-orange-500 text-white border-transparent", count: 1 },
  { key: "Complete", color: "bg-emerald-600 text-white border-transparent", count: 1 },
];

const SAMPLE_ROWS = [
  {
    sno: 1,
    createdBy: "Vijayalakshi",
    productDetails: "1 KV UPS\nQty: 10 | Model: SR-1KVA",
    poNumber: "PO/0426/0001",
    prNumber: "PR/0426/0001",
    vendor: { name: "Sukam Power", acknowledge: "Acknowledged", shipping: "In Transit" },
    warehouse: { name: "R. Selvam", status: "Partial" },
    accounts: { name: "P. Kumar", payment: "Advance" },
  },
  {
    sno: 2,
    createdBy: "Karthik R",
    productDetails: "3 Phase Stabilizer\nQty: 5 | Model: STB-3P",
    poNumber: "PO/0426/0002",
    prNumber: "PR/0426/0002",
    vendor: { name: "V-Guard Industries", acknowledge: "Acknowledged", shipping: "Delivered" },
    warehouse: { name: "M. Prabhu", status: "Complete" },
    accounts: { name: "S. Meena", payment: "Complete" },
  },
  {
    sno: 3,
    createdBy: "Priya S",
    productDetails: "Online UPS 2KVA\nQty: 2 | Model: OU-2000",
    poNumber: "PO/0426/0003",
    prNumber: "PR/0426/0003",
    vendor: { name: "APC by Schneider", acknowledge: "Pending", shipping: "—" },
    warehouse: { name: "R. Selvam", status: "Pending" },
    accounts: { name: "P. Kumar", payment: "—" },
  },
];

const warehouseStatusColor: Record<string, string> = {
  Pending:  "bg-amber-100 text-amber-700 border border-amber-200",
  Partial:  "bg-orange-100 text-orange-700 border border-orange-200",
  Complete: "bg-emerald-100 text-emerald-700 border border-emerald-200",
};

const paymentStatusColor: Record<string, string> = {
  Advance:  "bg-blue-100 text-blue-700 border border-blue-200",
  Partial:  "bg-orange-100 text-orange-700 border border-orange-200",
  Complete: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  "—":      "bg-slate-100 text-slate-400",
};

const vendorAckColor: Record<string, string> = {
  Acknowledged: "text-emerald-600 font-semibold",
  Pending:      "text-amber-600 font-semibold",
};

export function PurchaseTracker() {
  const [activeTab, setActiveTab] = useState("All");

  return (
    <div className="min-h-screen bg-[#F7F8FC] font-sans">
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: "Chivo, sans-serif" }}>
            Purchase Tracker
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Common module — Purchase · Warehouse · Accounts</p>
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">Purchase Team</span>
          <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">Warehouse</span>
          <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">Accounts</span>
        </div>
      </div>

      <div className="px-8 py-5">
        {/* Status Tabs */}
        <div className="flex gap-2 mb-5 flex-wrap">
          {STATUS_TABS.map(tab => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                  isActive ? tab.color : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {tab.key}
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${isActive ? "bg-white/25" : "bg-slate-100 text-slate-500"}`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Table */}
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400 w-12 border-b border-slate-100">S.No</th>
                  <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">Created By</th>
                  <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">Product Details</th>
                  <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">Details</th>
                  {/* Vendor Details — grouped header */}
                  <th colSpan={3} className="py-3 px-4 text-center text-xs font-bold uppercase tracking-wider text-blue-500 border-b border-blue-100 bg-blue-50">
                    Vendor Details
                  </th>
                  {/* Warehouse — grouped header */}
                  <th colSpan={2} className="py-3 px-4 text-center text-xs font-bold uppercase tracking-wider text-green-600 border-b border-green-100 bg-green-50">
                    Warehouse
                  </th>
                  {/* Accounts — grouped header */}
                  <th colSpan={2} className="py-3 px-4 text-center text-xs font-bold uppercase tracking-wider text-purple-600 border-b border-purple-100 bg-purple-50">
                    Accounts
                  </th>
                </tr>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th />
                  <th />
                  <th />
                  <th />
                  {/* Vendor sub-headers */}
                  <th className="py-2 px-3 text-xs text-slate-400 font-semibold text-left bg-blue-50/60 border-b border-blue-100">Name ↑↓</th>
                  <th className="py-2 px-3 text-xs text-slate-400 font-semibold text-left bg-blue-50/60 border-b border-blue-100">Acknowledge</th>
                  <th className="py-2 px-3 text-xs text-slate-400 font-semibold text-left bg-blue-50/60 border-b border-blue-100">Shipping</th>
                  {/* Warehouse sub-headers */}
                  <th className="py-2 px-3 text-xs text-slate-400 font-semibold text-left bg-green-50/60 border-b border-green-100">Name ↑↓</th>
                  <th className="py-2 px-3 text-xs text-slate-400 font-semibold text-left bg-green-50/60 border-b border-green-100">Status</th>
                  {/* Accounts sub-headers */}
                  <th className="py-2 px-3 text-xs text-slate-400 font-semibold text-left bg-purple-50/60 border-b border-purple-100">Name ↑↓</th>
                  <th className="py-2 px-3 text-xs text-slate-400 font-semibold text-left bg-purple-50/60 border-b border-purple-100">Payment</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_ROWS.map((row, idx) => (
                  <tr
                    key={row.sno}
                    className="hover:bg-slate-50/60 transition-colors"
                    style={{ background: idx % 2 === 0 ? "#fff" : "#FAFBFC", borderBottom: "1px solid #F1F5F9" }}
                  >
                    <td className="py-4 px-4 text-center text-xs font-bold text-slate-400">{row.sno}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {row.createdBy[0]}
                        </div>
                        <span className="text-sm font-medium text-slate-700">{row.createdBy}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm font-semibold text-slate-900">{row.productDetails.split("\n")[0]}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{row.productDetails.split("\n")[1]}</div>
                    </td>
                    <td className="py-4 px-4">
                      <button className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors mb-2 block w-full text-center">
                        View PO
                      </button>
                      <div className="text-xs text-slate-500">{row.poNumber}</div>
                      <div className="text-xs text-slate-400">{row.prNumber}</div>
                    </td>
                    {/* Vendor */}
                    <td className="py-4 px-3 bg-blue-50/20">
                      <span className="text-sm font-medium text-slate-700">{row.vendor.name}</span>
                    </td>
                    <td className="py-4 px-3 bg-blue-50/20">
                      <span className={`text-xs ${vendorAckColor[row.vendor.acknowledge] || "text-slate-500"}`}>
                        {row.vendor.acknowledge === "Acknowledged" ? "✓ " : "○ "}
                        {row.vendor.acknowledge}
                      </span>
                    </td>
                    <td className="py-4 px-3 bg-blue-50/20">
                      <span className="text-xs text-slate-600">{row.vendor.shipping}</span>
                    </td>
                    {/* Warehouse */}
                    <td className="py-4 px-3 bg-green-50/20">
                      <span className="text-sm font-medium text-slate-700">{row.warehouse.name}</span>
                    </td>
                    <td className="py-4 px-3 bg-green-50/20">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${warehouseStatusColor[row.warehouse.status] || "bg-slate-100 text-slate-500"}`}>
                        {row.warehouse.status}
                      </span>
                    </td>
                    {/* Accounts */}
                    <td className="py-4 px-3 bg-purple-50/20">
                      <span className="text-sm font-medium text-slate-700">{row.accounts.name}</span>
                    </td>
                    <td className="py-4 px-3 bg-purple-50/20">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${paymentStatusColor[row.accounts.payment] || "bg-slate-100 text-slate-500"}`}>
                        {row.accounts.payment}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
