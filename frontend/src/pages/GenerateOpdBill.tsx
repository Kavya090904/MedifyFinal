import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { mockSlips, mockBills, formatCurrency } from '@/data/mockData';
import { Search, Plus, Trash2, Receipt, Wallet, User, Clock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const YEARLY_BUDGET = 10000;
const OPD_CONSULTATION_FEE = 15;
const TAX_PERCENT = 2;
const LOW_STOCK_THRESHOLD = 10;

const mockMedicines = [
  { id: 'm1', name: 'Amoxicillin 500mg', description: 'Antibiotic - Capsule', unitPrice: 35, stock: 25 },
  { id: 'm2', name: 'Paracetamol 500mg', description: 'Analgesic - Tablet', unitPrice: 12.5, stock: 8 },
  { id: 'm3', name: 'Cough Syrup (Natural)', description: 'Expectorant - 100ml', unitPrice: 18, stock: 15 },
  { id: 'm4', name: 'Vitamin C Chews', description: 'Supplement - 30 tablets', unitPrice: 45, stock: 3 },
  { id: 'm5', name: 'ORS Sachets', description: 'Rehydration - 6 pcs', unitPrice: 60, stock: 40 },
  { id: 'm6', name: 'Ibuprofen 400mg', description: 'Anti-inflammatory - Tablet', unitPrice: 22, stock: 12 },
];

type CartItem = {
  medicineId: string;
  name: string;
  description: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  lowStock?: boolean;
};

export default function GenerateOpdBill() {
  const [slipId, setSlipId] = useState('');
  const [invoiceSuccess, setInvoiceSuccess] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [addMedicineId, setAddMedicineId] = useState('');
  const [addQty, setAddQty] = useState(1);
  const [addUnitPrice, setAddUnitPrice] = useState('');

  const selectedSlip = useMemo(
    () => mockSlips.find((s) => s.id === slipId || s.slipNumber === slipId),
    [slipId]
  );

  const studentBills = useMemo(() => {
    if (!selectedSlip) return [];
    // Find all slips for this student
    const studentSlips = mockSlips.filter((s) => s.studentId === selectedSlip.studentId);
    const slipIds = studentSlips.map((s) => s.id);
    // Find all bills for these slips
    return mockBills.filter((b) => slipIds.includes(b.slipId));
  }, [selectedSlip]);

  const totalSpent = useMemo(
    () => studentBills.reduce((sum, b) => sum + b.totalAmount, 0),
    [studentBills]
  );
  const walletBalance = selectedSlip ? YEARLY_BUDGET - totalSpent : 0;

  const subtotalMedicine = useMemo(
    () => cart.reduce((sum, c) => sum + c.subtotal, 0),
    [cart]
  );
  const taxAmount = ((subtotalMedicine + OPD_CONSULTATION_FEE) * TAX_PERCENT) / 100;
  const totalPayable = subtotalMedicine + OPD_CONSULTATION_FEE + taxAmount;
  const newWalletBalance = walletBalance - totalPayable;

  const lowStockMedicines = useMemo(
    () => mockMedicines.filter((m) => m.stock < LOW_STOCK_THRESHOLD),
    []
  );

  const handleAddToCart = () => {
    const medicine = mockMedicines.find((m) => m.id === addMedicineId);
    if (!medicine) {
      toast({ title: 'Select a medicine', variant: 'destructive' });
      return;
    }
    const qty = Math.max(1, parseInt(String(addQty)) || 1);
    const unitPrice = parseFloat(addUnitPrice) || medicine.unitPrice;
    const lowStock = medicine.stock < LOW_STOCK_THRESHOLD;
    setCart((prev) => [
      ...prev,
      {
        medicineId: medicine.id,
        name: medicine.name,
        description: medicine.description,
        quantity: qty,
        unitPrice,
        subtotal: qty * unitPrice,
        lowStock,
      },
    ]);
    setAddMedicineId('');
    setAddQty(1);
    setAddUnitPrice('');
  };

  const removeFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const handleGenerateInvoice = () => {
    if (!selectedSlip) {
      toast({ title: 'Select a patient slip', variant: 'destructive' });
      return;
    }
    if (cart.length === 0) {
      toast({ title: 'Add at least one medicine', variant: 'destructive' });
      return;
    }
    if (newWalletBalance < 0) {
      toast({ title: 'Insufficient wallet balance', variant: 'destructive' });
      return;
    }
    setInvoiceSuccess(true);
    toast({
      title: 'Invoice generated successfully',
      description: `Slip ID ${selectedSlip.slipNumber} processed.`,
    });
  };

  const resetForNew = () => {
    setSlipId('');
    setCart([]);
    setInvoiceSuccess(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">OPD Bill</h1>
          <p className="text-muted-foreground">
            Dispense medication for a patient and generate an invoice. Amount is deducted from the student&apos;s wallet.
          </p>
        </div>

        {/* Success banner */}
        {invoiceSuccess && (
          <div className="flex items-center justify-between rounded-lg border border-success/30 bg-success-light px-4 py-3">
            <div className="flex items-center gap-2 text-success">
              <Receipt className="w-5 h-5" />
              <span className="font-medium">Invoice generated successfully. Slip ID {selectedSlip?.slipNumber} processed.</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setInvoiceSuccess(false)}>
              Dismiss
            </Button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: Medicine Entry + Cart */}
          <div className="lg:col-span-2 space-y-6">
            {/* Slip / Patient lookup */}
            <Card className="card-elevated">
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Slip ID (e.g. SLP-2024-001)"
                      value={slipId}
                      onChange={(e) => setSlipId(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={slipId} onValueChange={setSlipId}>
                    <SelectTrigger className="w-full sm:w-[280px] bg-background">
                      <SelectValue placeholder="Or select patient slip" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockSlips
                        .filter((s) => s.status === 'approved' || s.status === 'used')
                        .map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.studentName} — {s.slipNumber}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Medicine Entry */}
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="text-lg">Medicine Entry</CardTitle>
                <CardDescription>
                  Dispensing medication for patient record {selectedSlip ? `#${selectedSlip.slipNumber}` : '—'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-end gap-4">
                  <div className="flex-1 min-w-[180px] space-y-2">
                    <Label>Medicine name</Label>
                    <Select value={addMedicineId} onValueChange={(v) => setAddMedicineId(v)}>
                      <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Start typing name" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockMedicines.map((m) => (
                          <SelectItem key={m.id} value={m.id}>
                            <div className="flex items-center justify-between gap-2">
                              <span>{m.name}</span>
                              {m.stock < LOW_STOCK_THRESHOLD && (
                                <span className="text-xs text-warning">Low stock: {m.stock} left</span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {addMedicineId && mockMedicines.find((m) => m.id === addMedicineId)?.stock !== undefined && (
                      <p className="text-xs text-muted-foreground">
                        Low stock: {mockMedicines.find((m) => m.id === addMedicineId)?.stock} left
                      </p>
                    )}
                  </div>
                  <div className="w-24 space-y-2">
                    <Label>Qty</Label>
                    <Input
                      type="number"
                      min={1}
                      value={addQty}
                      onChange={(e) => setAddQty(parseInt(e.target.value) || 1)}
                      className="bg-background"
                    />
                  </div>
                  <div className="w-32 space-y-2">
                    <Label>Unit price (₹)</Label>
                    <Input
                      type="number"
                      min={0}
                      step={0.01}
                      value={addUnitPrice || (mockMedicines.find((m) => m.id === addMedicineId)?.unitPrice ?? '')}
                      onChange={(e) => setAddUnitPrice(e.target.value)}
                      placeholder={mockMedicines.find((m) => m.id === addMedicineId)?.unitPrice.toString()}
                      className="bg-background"
                    />
                  </div>
                  <Button className="btn-gradient-primary gap-1" onClick={handleAddToCart}>
                    <Plus className="w-4 h-4" />
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Prescribed Medicine Cart */}
            <Card className="card-elevated">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Prescribed medicine cart</CardTitle>
                  <CardDescription>Items added for this slip</CardDescription>
                </div>
                <Badge variant="secondary">{cart.length} items</Badge>
              </CardHeader>
              <CardContent>
                {cart.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground text-sm">
                    Add medicines using the form above.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medicine</TableHead>
                        <TableHead className="w-24 text-center">Quantity</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                        <TableHead className="w-16"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {cart.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{item.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {item.description}
                                {item.lowStock && (
                                  <span className="ml-1 text-warning">@ LOW STOCK</span>
                                )}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(item.subtotal)}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:bg-destructive/10"
                              onClick={() => removeFromCart(index)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right: Student wallet + Invoice summary + Inventory */}
          <div className="space-y-6">
            {/* Student wallet balance */}
            <Card className="card-elevated border-primary/20">
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  Student wallet balance
                </p>
                <p className="text-2xl font-bold text-primary mt-1">
                  {selectedSlip ? formatCurrency(walletBalance) : '—'}
                </p>
                {selectedSlip && (
                  <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1">
                    <User className="w-4 h-4" />
                    {selectedSlip.studentName} (ID: {selectedSlip.studentId})
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Invoice summary */}
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-primary" />
                  Invoice summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal medicine</span>
                  <span className="font-medium">{formatCurrency(subtotalMedicine)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">OPD consultation fee</span>
                  <span className="font-medium">{formatCurrency(OPD_CONSULTATION_FEE)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Clinic service tax ({TAX_PERCENT}%)</span>
                  <span className="font-medium">{formatCurrency(taxAmount)}</span>
                </div>
                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-foreground">Total payable</span>
                    <span className="text-xl font-bold text-foreground">{formatCurrency(totalPayable)}</span>
                  </div>
                </div>
                {selectedSlip && (
                  <>
                    <div className="rounded-lg bg-muted/50 p-3 mt-3">
                      <p className="text-xs text-muted-foreground">After deduction balance</p>
                      <p className="text-lg font-semibold text-success">
                        New wallet total: {formatCurrency(Math.max(0, newWalletBalance))}
                      </p>
                    </div>
                    <Button
                      className="w-full btn-gradient-primary mt-4 gap-2"
                      onClick={handleGenerateInvoice}
                      disabled={cart.length === 0 || newWalletBalance < 0}
                    >
                      <Receipt className="w-4 h-4" />
                      Generate invoice
                    </Button>
                    <p className="text-xs text-muted-foreground text-center mt-2">
                      By clicking &quot;Generate invoice&quot;, the total amount will be automatically deducted from the student&apos;s digital wallet.
                    </p>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Inventory watch */}
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Clock className="w-4 h-4 text-warning" />
                  Inventory watch
                </CardTitle>
                <CardDescription>Low stock items</CardDescription>
              </CardHeader>
              <CardContent>
                {lowStockMedicines.length === 0 ? (
                  <p className="text-sm text-muted-foreground">All items are well stocked.</p>
                ) : (
                  <ul className="space-y-2">
                    {lowStockMedicines.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between text-sm p-2 rounded-lg bg-warning-light/50 border border-warning/20"
                      >
                        <span className="font-medium">{m.name}</span>
                        <span className="text-warning font-medium">{m.stock} left</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {invoiceSuccess && (
          <div className="flex justify-end">
            <Button variant="outline" onClick={resetForNew}>
              New invoice
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
