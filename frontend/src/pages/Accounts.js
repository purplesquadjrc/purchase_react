import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { FileText, CurrencyDollar, CheckCircle, Warning } from '@phosphor-icons/react';
import { toast } from 'sonner';

export const Accounts = () => {
  const { data, addInvoice, addPayment } = useERP();
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [invoiceFormData, setInvoiceFormData] = useState({
    vendorId: '',
    poId: '',
    grnId: '',
    invoiceNumber: '',
    invoiceDate: '',
    dueDate: '',
    amount: ''
  });
  const [paymentFormData, setPaymentFormData] = useState({
    amount: '',
    mode: '',
    referenceNumber: ''
  });

  const handleVendorSelect = (vendorId) => {
    setInvoiceFormData({ ...invoiceFormData, vendorId, poId: '', grnId: '' });
  };

  const handlePOSelect = (poId) => {
    setInvoiceFormData({ ...invoiceFormData, poId, grnId: '' });
  };

  const handleInvoiceSubmit = (e) => {
    e.preventDefault();
    const po = data.purchaseOrders.find(p => p.id === invoiceFormData.poId);
    const grn = data.grns.find(g => g.id === invoiceFormData.grnId);

    if (!po || !grn) {
      toast.error('Invalid PO or GRN');
      return;
    }

    const invoiceAmount = Number(invoiceFormData.amount);
    let matchingStatus = 'Verified';

    if (Math.abs(invoiceAmount - po.totalAmount) > 1) {
      matchingStatus = 'Hold';
      toast.warning('Invoice amount mismatch with PO. Status set to Hold.');
    }

    const invoice = {
      ...invoiceFormData,
      totalAmount: invoiceAmount,
      status: matchingStatus
    };

    addInvoice(invoice);
    toast.success('Invoice created successfully');
    setIsInvoiceOpen(false);
    resetInvoiceForm();
  };

  const handlePayment = (e) => {
    e.preventDefault();
    const payment = {
      invoiceId: selectedInvoice.id,
      amount: Number(paymentFormData.amount),
      mode: paymentFormData.mode,
      referenceNumber: paymentFormData.referenceNumber
    };
    addPayment(payment);
    toast.success('Payment recorded successfully');
    setIsPaymentOpen(false);
    resetPaymentForm();
  };

  const resetInvoiceForm = () => {
    setInvoiceFormData({
      vendorId: '',
      poId: '',
      grnId: '',
      invoiceNumber: '',
      invoiceDate: '',
      dueDate: '',
      amount: ''
    });
  };

  const resetPaymentForm = () => {
    setPaymentFormData({
      amount: '',
      mode: '',
      referenceNumber: ''
    });
  };

  const openPaymentDialog = (invoice) => {
    setSelectedInvoice(invoice);
    setPaymentFormData({ ...paymentFormData, amount: invoice.totalAmount.toString() });
    setIsPaymentOpen(true);
  };

  const getVendorName = (vendorId) => {
    const vendor = data.vendors.find(v => v.id === vendorId);
    return vendor?.name || 'N/A';
  };

  const getPONumber = (poId) => {
    const po = data.purchaseOrders.find(p => p.id === poId);
    return po?.poNumber || 'N/A';
  };

  const getGRNNumber = (grnId) => {
    const grn = data.grns.find(g => g.id === grnId);
    return grn?.grnNumber || 'N/A';
  };

  const vendorPOs = invoiceFormData.vendorId
    ? data.purchaseOrders.filter(po => po.vendorId === invoiceFormData.vendorId && ['Completed', 'Partially Received'].includes(po.status))
    : [];

  const poGRNs = invoiceFormData.poId
    ? data.grns.filter(g => g.poId === invoiceFormData.poId)
    : [];

  const perform3WayMatch = (invoice) => {
    const po = data.purchaseOrders.find(p => p.id === invoice.poId);
    const grn = data.grns.find(g => g.id === invoice.grnId);
    if (!po || !grn) return null;

    return {
      po,
      grn,
      invoice,
      amountMatch: Math.abs(invoice.totalAmount - po.totalAmount) < 1
    };
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>
          Accounts
        </h1>
        <Dialog open={isInvoiceOpen} onOpenChange={(open) => { setIsInvoiceOpen(open); if (!open) resetInvoiceForm(); }}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl" data-testid="create-invoice-button">
              <FileText size={20} className="mr-2" weight="regular" />
              Create Invoice
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Invoice</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleInvoiceSubmit} className="space-y-4" data-testid="invoice-form">
              <div>
                <Label>Vendor *</Label>
                <Select value={invoiceFormData.vendorId} onValueChange={handleVendorSelect} required>
                  <SelectTrigger data-testid="vendor-select-invoice">
                    <SelectValue placeholder="Select vendor" />
                  </SelectTrigger>
                  <SelectContent>
                    {data.vendors.map(vendor => (
                      <SelectItem key={vendor.id} value={vendor.id}>{vendor.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Purchase Order *</Label>
                <Select value={invoiceFormData.poId} onValueChange={handlePOSelect} required disabled={!invoiceFormData.vendorId}>
                  <SelectTrigger data-testid="po-select-invoice">
                    <SelectValue placeholder="Select PO" />
                  </SelectTrigger>
                  <SelectContent>
                    {vendorPOs.map(po => (
                      <SelectItem key={po.id} value={po.id}>{po.poNumber}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>GRN *</Label>
                <Select value={invoiceFormData.grnId} onValueChange={(value) => setInvoiceFormData({ ...invoiceFormData, grnId: value })} required disabled={!invoiceFormData.poId}>
                  <SelectTrigger data-testid="grn-select-invoice">
                    <SelectValue placeholder="Select GRN" />
                  </SelectTrigger>
                  <SelectContent>
                    {poGRNs.map(grn => (
                      <SelectItem key={grn.id} value={grn.id}>{grn.grnNumber}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Invoice Number *</Label>
                  <Input
                    value={invoiceFormData.invoiceNumber}
                    onChange={(e) => setInvoiceFormData({ ...invoiceFormData, invoiceNumber: e.target.value })}
                    required
                    data-testid="invoice-number-input"
                  />
                </div>
                <div>
                  <Label>Invoice Date *</Label>
                  <Input
                    type="date"
                    value={invoiceFormData.invoiceDate}
                    onChange={(e) => setInvoiceFormData({ ...invoiceFormData, invoiceDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Due Date *</Label>
                  <Input
                    type="date"
                    value={invoiceFormData.dueDate}
                    onChange={(e) => setInvoiceFormData({ ...invoiceFormData, dueDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Amount *</Label>
                  <Input
                    type="number"
                    value={invoiceFormData.amount}
                    onChange={(e) => setInvoiceFormData({ ...invoiceFormData, amount: e.target.value })}
                    required
                    data-testid="invoice-amount-input"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsInvoiceOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" data-testid="submit-invoice-button">
                  Create Invoice
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="invoices" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="invoices" data-testid="invoices-tab">Invoices</TabsTrigger>
          <TabsTrigger value="matching" data-testid="matching-tab">3-Way Matching</TabsTrigger>
        </TabsList>

        <TabsContent value="invoices">
          <div className="bg-white border border-slate-100 rounded-xl overflow-hidden">
            <table className="w-full" data-testid="invoices-table">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Invoice #</th>
                  <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Vendor</th>
                  <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">PO Number</th>
                  <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Date</th>
                  <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Status</th>
                  <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Amount</th>
                  <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.invoices.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-12">
                      <p className="text-sm text-slate-600">No invoices created yet</p>
                    </td>
                  </tr>
                ) : (
                  data.invoices.map((invoice, idx) => (
                    <tr key={invoice.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} data-testid={`invoice-row-${invoice.id}`}>
                      <td className="py-3 px-4 text-sm text-slate-900 font-medium">{invoice.invoiceNumber}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">{getVendorName(invoice.vendorId)}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">{getPONumber(invoice.poId)}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">{invoice.invoiceDate}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-sm ${
                          invoice.status === 'Hold' ? 'bg-red-100 text-red-700' :
                          invoice.status === 'Verified' ? 'bg-blue-100 text-blue-700' :
                          invoice.status === 'Paid' ? 'bg-green-100 text-green-800' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {invoice.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-900 font-semibold text-right">₹{invoice.totalAmount.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-4 text-right">
                        {invoice.status !== 'Paid' && (
                          <Button
                            size="sm"
                            onClick={() => openPaymentDialog(invoice)}
                            className="bg-[#10B981] hover:bg-[#059669]"
                            data-testid={`pay-invoice-${invoice.id}`}
                          >
                            <CurrencyDollar size={16} className="mr-1" />
                            Pay
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="matching">
          <div className="space-y-6">
            {data.invoices.map(invoice => {
              const match = perform3WayMatch(invoice);
              if (!match) return null;

              return (
                <div key={invoice.id} className="bg-white border border-slate-100 rounded-xl p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">Invoice {invoice.invoiceNumber}</h3>
                      <p className="text-sm text-slate-600">Vendor: {getVendorName(invoice.vendorId)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {match.amountMatch ? (
                        <div className="flex items-center gap-2 text-green-700">
                          <CheckCircle size={20} weight="fill" />
                          <span className="text-sm font-medium">Match</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-red-700">
                          <Warning size={20} weight="fill" />
                          <span className="text-sm font-medium">Mismatch</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-slate-50 rounded-xl">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 mb-2">Purchase Order</p>
                      <p className="text-sm text-slate-900 font-medium">{match.po.poNumber}</p>
                      <p className="text-lg font-bold text-blue-600 mt-2">₹{match.po.totalAmount.toLocaleString('en-IN')}</p>
                      <p className="text-xs text-slate-600 mt-1">Total Qty: {match.po.totalQuantity}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 mb-2">GRN</p>
                      <p className="text-sm text-slate-900 font-medium">{match.grn.grnNumber}</p>
                      <p className="text-sm text-slate-600 mt-2">Items: {match.grn.items.length}</p>
                      <p className="text-xs text-slate-600 mt-1">Accepted: {match.grn.items.reduce((sum, item) => sum + item.acceptedQty, 0)}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 mb-2">Invoice</p>
                      <p className="text-sm text-slate-900 font-medium">{invoice.invoiceNumber}</p>
                      <p className="text-lg font-bold text-blue-600 mt-2">₹{invoice.totalAmount.toLocaleString('en-IN')}</p>
                      <p className="text-xs text-slate-600 mt-1">Due: {invoice.dueDate}</p>
                    </div>
                  </div>
                </div>
              );
            })}
            {data.invoices.length === 0 && (
              <div className="text-center py-12">
                <p className="text-sm text-slate-600">No invoices to match</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Payment Dialog */}
      <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePayment} className="space-y-4" data-testid="payment-form">
            <div>
              <Label>Amount *</Label>
              <Input
                type="number"
                value={paymentFormData.amount}
                onChange={(e) => setPaymentFormData({ ...paymentFormData, amount: e.target.value })}
                required
                data-testid="payment-amount-input"
              />
            </div>
            <div>
              <Label>Payment Mode *</Label>
              <Select value={paymentFormData.mode} onValueChange={(value) => setPaymentFormData({ ...paymentFormData, mode: value })} required>
                <SelectTrigger data-testid="payment-mode-select">
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="Cheque">Cheque</SelectItem>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  <SelectItem value="UPI">UPI</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Reference Number</Label>
              <Input
                value={paymentFormData.referenceNumber}
                onChange={(e) => setPaymentFormData({ ...paymentFormData, referenceNumber: e.target.value })}
                data-testid="payment-reference-input"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsPaymentOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" data-testid="submit-payment-button">
                Record Payment
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
