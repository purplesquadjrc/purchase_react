import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Plus, Pencil, Trash, MapPin } from '@phosphor-icons/react';

export const Vendors = () => {
  const { data, addVendor, updateVendor, deleteVendor } = useERP();
  const [isOpen, setIsOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    mobile: '',
    email: '',
    gstNumber: '',
    paymentTerms: '',
    creditLimit: '',
    locations: [{ address: '', city: '', state: '', pincode: '' }],
    isActive: true
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const vendorData = {
      ...formData,
      creditLimit: Number(formData.creditLimit),
      locations: formData.locations.map((loc, idx) => ({
        ...loc,
        id: editingVendor ? loc.id : `VL${Date.now()}${idx}`
      }))
    };
    if (editingVendor) {
      updateVendor(editingVendor.id, vendorData);
    } else {
      addVendor(vendorData);
    }
    setIsOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      contactPerson: '',
      mobile: '',
      email: '',
      gstNumber: '',
      paymentTerms: '',
      creditLimit: '',
      locations: [{ address: '', city: '', state: '', pincode: '' }],
      isActive: true
    });
    setEditingVendor(null);
  };

  const handleEdit = (vendor) => {
    setEditingVendor(vendor);
    setFormData(vendor);
    setIsOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this vendor?')) {
      deleteVendor(id);
    }
  };

  const addLocation = () => {
    setFormData({
      ...formData,
      locations: [...formData.locations, { address: '', city: '', state: '', pincode: '' }]
    });
  };

  const updateLocation = (index, field, value) => {
    const newLocations = [...formData.locations];
    newLocations[index][field] = value;
    setFormData({ ...formData, locations: newLocations });
  };

  const removeLocation = (index) => {
    if (formData.locations.length > 1) {
      const newLocations = formData.locations.filter((_, i) => i !== index);
      setFormData({ ...formData, locations: newLocations });
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>
          Vendors
        </h1>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl" data-testid="add-vendor-button">
              <Plus size={20} className="mr-2" weight="regular" />
              Add Vendor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingVendor ? 'Edit Vendor' : 'Add Vendor'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6" data-testid="vendor-form">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Vendor Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    data-testid="vendor-name-input"
                  />
                </div>
                <div>
                  <Label htmlFor="contactPerson">Contact Person *</Label>
                  <Input
                    id="contactPerson"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="mobile">Mobile *</Label>
                  <Input
                    id="mobile"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="gstNumber">GST Number</Label>
                  <Input
                    id="gstNumber"
                    value={formData.gstNumber}
                    onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="paymentTerms">Payment Terms</Label>
                  <Input
                    id="paymentTerms"
                    value={formData.paymentTerms}
                    onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="creditLimit">Credit Limit</Label>
                  <Input
                    id="creditLimit"
                    type="number"
                    value={formData.creditLimit}
                    onChange={(e) => setFormData({ ...formData, creditLimit: e.target.value })}
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between mb-4">
                  <Label className="text-base">Vendor Locations</Label>
                  <Button type="button" size="sm" onClick={addLocation} variant="outline">
                    <Plus size={16} className="mr-1" /> Add Location
                  </Button>
                </div>
                {formData.locations.map((location, index) => (
                  <div key={index} className="mb-4 p-4 bg-slate-50 rounded-xl">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-slate-700">Location {index + 1}</span>
                      {formData.locations.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLocation(index)}
                          className="text-red-600 text-sm hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <Label>Address</Label>
                        <Input
                          value={location.address}
                          onChange={(e) => updateLocation(index, 'address', e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <Label>City</Label>
                        <Input
                          value={location.city}
                          onChange={(e) => updateLocation(index, 'city', e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <Label>State</Label>
                        <Input
                          value={location.state}
                          onChange={(e) => updateLocation(index, 'state', e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <Label>Pincode</Label>
                        <Input
                          value={location.pincode}
                          onChange={(e) => updateLocation(index, 'pincode', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" data-testid="vendor-submit-button">
                  {editingVendor ? 'Update' : 'Add'} Vendor
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white border border-slate-100 rounded-xl overflow-hidden">
        <table className="w-full" data-testid="vendors-table">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Name</th>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Contact Person</th>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Email</th>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Payment Terms</th>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Locations</th>
              <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.vendors.map((vendor, idx) => (
              <tr key={vendor.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} data-testid={`vendor-row-${vendor.id}`}>
                <td className="py-3 px-4 text-sm text-slate-900 font-medium">{vendor.name}</td>
                <td className="py-3 px-4 text-sm text-slate-600">{vendor.contactPerson}</td>
                <td className="py-3 px-4 text-sm text-slate-600">{vendor.email}</td>
                <td className="py-3 px-4 text-sm text-slate-600">{vendor.paymentTerms}</td>
                <td className="py-3 px-4 text-sm text-slate-600">
                  <div className="flex items-center gap-1">
                    <MapPin size={14} className="text-slate-400" />
                    {vendor.locations.length} location(s)
                  </div>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => handleEdit(vendor)}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      data-testid={`edit-vendor-${vendor.id}`}
                    >
                      <Pencil size={16} className="text-slate-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(vendor.id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      data-testid={`delete-vendor-${vendor.id}`}
                    >
                      <Trash size={16} className="text-red-600" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
