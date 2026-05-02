export function NavigationRedesign() {
  const before = [
    { section: "ANALYTICS", items: [{ icon: "📊", label: "Dashboard" }] },
    { section: "CATALOGUE", items: [
      { icon: "📦", label: "Products" },
      { icon: "👥", label: "Vendors" },
      { icon: "🧊", label: "Vendor Products" },
      { icon: "🔗", label: "Vendor Mapping" },
    ]},
    { section: "PROCUREMENT", items: [
      { icon: "🛒", label: "Purchase Request" },
      { icon: "📄", label: "Purchase Orders" },
      { icon: "🏭", label: "GRN", removed: true },
      { icon: "💰", label: "Accounts", removed: true },
    ]},
  ];

  const after = [
    { section: "ANALYTICS", items: [{ icon: "📊", label: "Dashboard" }] },
    { section: "CATALOGUE", items: [
      { icon: "📦", label: "Products" },
      { icon: "👥", label: "Vendors" },
      { icon: "🧊", label: "Vendor Products" },
      { icon: "🔗", label: "Vendor Mapping" },
    ]},
    { section: "PROCUREMENT", items: [
      { icon: "🛒", label: "Purchase Request" },
      { icon: "📄", label: "Purchase Orders" },
      { icon: "📋", label: "Purchase Tracker", isNew: true },
    ]},
  ];

  const NavItem = ({
    icon, label, removed = false, isNew = false
  }: { icon: string; label: string; removed?: boolean; isNew?: boolean }) => (
    <div className={`flex items-center gap-3 px-3 py-2 rounded-lg mx-2 ${
      removed ? "opacity-40 line-through bg-red-50" :
      isNew ? "bg-blue-600 text-white" :
      "text-slate-300 hover:bg-slate-800"
    }`}>
      <span className="text-base">{icon}</span>
      <span className={`text-sm font-medium ${removed ? "text-red-500" : isNew ? "text-white" : ""}`}>
        {label}
      </span>
      {isNew && (
        <span className="ml-auto text-xs bg-white/20 px-1.5 py-0.5 rounded-full font-bold">NEW</span>
      )}
      {removed && (
        <span className="ml-auto text-xs bg-red-100 text-red-500 px-1.5 py-0.5 rounded-full">REMOVED</span>
      )}
    </div>
  );

  const SidebarPanel = ({ title, nav, label, labelColor }: { title: string; nav: typeof before; label: string; labelColor: string }) => (
    <div className="flex-1">
      <div className={`text-center py-2 rounded-t-xl text-xs font-bold uppercase tracking-widest ${labelColor}`}>
        {label}
      </div>
      <div className="bg-[#1E293B] rounded-b-xl overflow-hidden shadow-lg">
        {/* App logo */}
        <div className="px-4 py-4 border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">P</div>
            <div>
              <div className="text-white text-sm font-bold">ProcureSync</div>
              <div className="text-slate-400 text-xs">ERP Platform</div>
            </div>
          </div>
        </div>

        {/* Nav sections */}
        <div className="py-3">
          {nav.map(section => (
            <div key={section.section} className="mb-4">
              <div className="px-5 pb-1 text-xs font-bold uppercase tracking-widest text-slate-500">
                {section.section}
              </div>
              {section.items.map(item => (
                <NavItem key={item.label} icon={item.icon} label={item.label} removed={(item as any).removed} isNew={(item as any).isNew} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 p-8 font-sans flex flex-col items-center">
      <h2 className="text-2xl font-bold text-slate-800 mb-2" style={{ fontFamily: "Chivo, sans-serif" }}>
        Navigation Redesign
      </h2>
      <p className="text-slate-500 text-sm mb-8 text-center">
        GRN + Accounts modules replaced by a single unified Purchase Tracker
      </p>

      <div className="flex gap-8 w-full max-w-2xl">
        <SidebarPanel title="Before" nav={before} label="BEFORE" labelColor="bg-red-100 text-red-600" />

        {/* Arrow */}
        <div className="flex items-center self-center">
          <div className="text-3xl text-blue-500 font-bold">→</div>
        </div>

        <SidebarPanel title="After" nav={after} label="AFTER" labelColor="bg-green-100 text-green-700" />
      </div>

      {/* Legend */}
      <div className="mt-8 flex gap-6 text-xs text-slate-500">
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-red-100 border border-red-200 block" />Removed</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-blue-600 block" />New module</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-slate-700 block" />Unchanged</div>
      </div>
    </div>
  );
}
