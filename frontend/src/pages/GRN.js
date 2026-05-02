import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Package } from '@phosphor-icons/react';
import { toast } from 'sonner';

export const GRN = () => {
  const { data, addGRN } = useERP();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPOId, setSelectedPOId] = useState('');
  const [grnItems, setGrnItems] = useState([]);

  const availablePOs = data.purchaseOrders.filter(po =>
    po.status === 'Sent' || po.status === 'Partially Received'
  );

  const handlePOSelect = (poId) => {
    setSelectedPOId(poId);
    const po = data.purchaseOrders.find(p => p.id === poId);
    if (po) {
      const items = po.items.map(item => ({
        ...item,
        orderedQty: item.quantity,
        receivedQty: 0,
        damagedQty: 0,
        acceptedQty: 0
      }));
      setGrnItems(items);
    }
  };

  const handleItemUpdate = (index, field, value) => {
    const newItems = [...grnItems];
    const numValue = Number(value) || 0;
    newItems[index][field] = numValue;

    if (field === 'receivedQty' || field === 'damagedQty') {
      newItems[index].acceptedQty = newItems[index].receivedQty - newItems[index].damagedQty;
    }

    setGrnItems(newItems);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedPOId) {
      toast.error('Please select a PO');
      return;
    }

    const grn = {
      poId: selectedPOId,
      items: grnItems.map(item => ({
        productId: item.productId,
        productName: item.productName,
        orderedQty: item.orderedQty,
        receivedQty: item.receivedQty,
        damagedQty: item.damagedQty,
        acceptedQty: item.acceptedQty
      }))
    };

    addGRN(grn);
    toast.success('GRN created successfully');
    setIsOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setSelectedPOId('');
    setGrnItems([]);
  };

  const getVendorName = (vendorId) => {
    const vendor = data.vendors.find(v => v.id === vendorId);
    return vendor?.name || 'N/A';
  };

  const getPONumber = (poId) => {
    const po = data.purchaseOrders.find(p => p.id === poId);
    return po?.poNumber || 'N/A';
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>
          Goods Receipt Note (GRN)
        </h1>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl" data-testid="create-grn-button">
              <Package size={20} className="mr-2" weight="regular" />
              Create GRN
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Goods Receipt Note</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6" data-testid="grn-form">
              <div>
                <Label>Select Purchase Order *</Label>
                <Select value={selectedPOId} onValueChange={handlePOSelect} required>
                  <SelectTrigger data-testid="po-select-grn">
                    <SelectValue placeholder="Select a PO" />
                  </SelectTrigger>
                  <SelectContent>
                    {availablePOs.map(po => (
                      <SelectItem key={po.id} value={po.id}>
                        {po.poNumber} - {getVendorName(po.vendorId)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {grnItems.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-3">Receive Items</h3>
                  <div className="border border-slate-100 rounded-xl overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-2 px-3">Product</th>
                          <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-2 px-3">Ordered</th>
                          <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-2 px-3">Received</th>
                          <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-2 px-3">Damaged</th>
                          <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-2 px-3">Accepted</th>
                        </tr>
                      </thead>
                      <tbody>
                        {grnItems.map((item, idx) => (
                          <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                            <td className="py-2 px-3 text-sm text-slate-900">{item.productName}</td>
                            <td className="py-2 px-3 text-sm text-slate-900 font-semibold text-right">{item.orderedQty}</td>
                            <td className="py-2 px-3 text-right">
                              <Input
                                type="number"
                                min="0"
                                max={item.orderedQty}
                                value={item.receivedQty}
                                onChange={(e) => handleItemUpdate(idx, 'receivedQty', e.target.value)}
                                className="w-20 text-right"
                                data-testid={`received-qty-${idx}`}
                              />
                            </td>
                            <td className="py-2 px-3 text-right">
                              <Input
                                type="number"
                                min="0"
                                max={item.receivedQty}
                                value={item.damagedQty}
                                onChange={(e) => handleItemUpdate(idx, 'damagedQty', e.target.value)}
                                className="w-20 text-right"
                                data-testid={`damaged-qty-${idx}`}
                              />
                            </td>
                            <td className="py-2 px-3 text-sm font-semibold text-right">
                              <span className="text-green-700">{item.acceptedQty}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" data-testid="submit-grn-button">
                  Submit GRN
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white border border-slate-100 rounded-xl overflow-hidden">
        <table className="w-full" data-testid="grn-table">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">GRN Number</th>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">PO Number</th>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">GRN Date</th>
              <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Items</th>
              <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Total Accepted</th>
            </tr>
          </thead>
          <tbody>
            {data.grns.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-12">
                  <div className="flex flex-col items-center gap-4">
                    <img
                      src="https://images.unsplash.com/photo-1573376671258-62ee7b68c853?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxNzV8MHwxfHNlYXJjaHwyfHxlbXB0eSUyMHdhcmVob3VzZSUyMGJveHxlbnwwfHx8fDE3NzU3MzQ5MDJ8MA&ixlib=rb-4.1.0&q=85"
                      alt="No data"
                      className="w-32 h-32 object-cover rounded-sm opacity-50"
                    />
                    <p className="text-sm text-slate-600">No GRNs created yet</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.grns.map((grn, idx) => {
                const totalAccepted = grn.items.reduce((sum, item) => sum + item.acceptedQty, 0);
                return (
                  <tr key={grn.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} data-testid={`grn-row-${grn.id}`}>
                    <td className="py-3 px-4 text-sm text-slate-900 font-medium">{grn.grnNumber}</td>
                    <td className="py-3 px-4 text-sm text-slate-600">{getPONumber(grn.poId)}</td>
                    <td className="py-3 px-4 text-sm text-slate-600">{grn.grnDate}</td>
                    <td className="py-3 px-4 text-sm text-slate-600 text-right">{grn.items.length}</td>
                    <td className="py-3 px-4 text-sm text-slate-900 font-semibold text-right">{totalAccepted}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
