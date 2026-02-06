import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { FormStepper } from '@/components/ui/form-stepper';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { mockSlips, mockBills, departments, formatCurrency, formatDate } from '@/data/mockData';
import { ArrowLeft, ArrowRight, Receipt, User, Building2, Wallet, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const ipdSteps = [
  { id: 1, title: 'Patient details', description: 'Select patient' },
  { id: 2, title: 'Admission', description: 'Ward & dates' },
  { id: 3, title: 'Charges', description: 'Items & amounts' },
  { id: 4, title: 'Review', description: 'Confirm & generate' },
];

const defaultCharges = [
  { description: 'Room charges (per day)', quantity: 1, unitPrice: 1500, amount: 1500 },
  { description: 'Consultation', quantity: 1, unitPrice: 500, amount: 500 },
  { description: 'Lab tests', quantity: 1, unitPrice: 800, amount: 800 },
];

const YEARLY_BUDGET = 10000;

export default function GenerateIpdBill() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [patientSlipId, setPatientSlipId] = useState('');
  const [ward, setWard] = useState('');
  const [admissionDate, setAdmissionDate] = useState('');
  const [dischargeDate, setDischargeDate] = useState('');
  const [charges, setCharges] = useState(defaultCharges);

  const patientSlip = useMemo(
    () => mockSlips.find((s) => s.id === patientSlipId || s.slipNumber === patientSlipId),
    [patientSlipId]
  );

  const totalAmount = useMemo(
    () => charges.reduce((sum, c) => sum + (c.quantity * c.unitPrice), 0),
    [charges]
  );

  const walletBalance = useMemo(() => {
    if (!patientSlip) return 0;
    // Find all slips for this student
    const studentSlips = mockSlips.filter((s) => s.studentId === patientSlip.studentId);
    const slipIds = studentSlips.map((s) => s.id);
    // Find all bills for these slips
    const studentBills = mockBills.filter((b) => slipIds.includes(b.slipId));
    const totalSpent = studentBills.reduce((sum, b) => sum + b.totalAmount, 0);
    return YEARLY_BUDGET - totalSpent;
  }, [patientSlip]);

  const updateCharge = (index: number, field: 'quantity' | 'unitPrice', value: number) => {
    setCharges((prev) => {
      const next = prev.map((c, i) => {
        if (i !== index) return c;
        const updated = { ...c, [field]: value };
        updated.amount = updated.quantity * updated.unitPrice;
        return updated;
      });
      return next;
    });
  };

  const handleNext = () => {
    if (currentStep < 4) setCurrentStep((s) => s + 1);
  };

  const handlePrevious = () => {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 1200));
    setIsSubmitting(false);
    setIsSubmitted(true);
    toast({
      title: 'IPD bill generated',
      description: `Bill of ${formatCurrency(totalAmount)} created for ${patientSlip?.studentName}.`,
    });
  };

  if (isSubmitted) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto text-center py-12">
          <div className="w-20 h-20 rounded-full bg-success-light mx-auto mb-6 flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-success" />
          </div>
          <h1 className="text-3xl font-bold mb-4">IPD Bill Generated</h1>
          <p className="text-muted-foreground mb-2">
            Bill of <strong>{formatCurrency(totalAmount)}</strong> has been created for {patientSlip?.studentName}.
          </p>
          <div className="flex gap-4 justify-center mt-8">
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
            <Button className="btn-gradient-primary" onClick={() => { setCurrentStep(1); setIsSubmitted(false); setPatientSlipId(''); setWard(''); setAdmissionDate(''); setDischargeDate(''); setCharges(defaultCharges); }}>
              Generate another
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Patient (slip number or select)</Label>
              <Select value={patientSlipId} onValueChange={setPatientSlipId}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Select patient" />
                </SelectTrigger>
                <SelectContent>
                  {mockSlips
                    .filter((s) => s.status === 'approved' || s.status === 'used')
                    .map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.studentName} — {s.slipNumber} ({s.studentId})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            {patientSlip && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-muted/30 p-4">
                  <p className="font-semibold text-foreground">{patientSlip.studentName}</p>
                  <p className="text-sm text-muted-foreground">{patientSlip.studentId} • {patientSlip.department}</p>
                  <p className="text-sm text-muted-foreground">{patientSlip.slipNumber} • {formatDate(patientSlip.date)}</p>
                </div>
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 flex flex-col justify-center">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                    Wallet Balance
                  </p>
                  <p className="text-2xl font-bold text-primary mt-1">
                    {formatCurrency(walletBalance)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Yearly Limit: {formatCurrency(YEARLY_BUDGET)}
                  </p>
                </div>
              </div>
            )}
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Ward / Room</Label>
              <Input
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                placeholder="e.g. General Ward A-101"
                className="bg-background"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Admission date</Label>
                <Input
                  type="date"
                  value={admissionDate}
                  onChange={(e) => setAdmissionDate(e.target.value)}
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label>Discharge date</Label>
                <Input
                  type="date"
                  value={dischargeDate}
                  onChange={(e) => setDischargeDate(e.target.value)}
                  className="bg-background"
                />
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <p className="text-sm text-muted-foreground">Edit quantity and unit price as needed.</p>
            <div className="space-y-4">
              {charges.map((item, index) => (
                <div key={index} className="flex flex-wrap items-center gap-4 p-4 rounded-lg border border-border bg-card">
                  <div className="flex-1 min-w-[200px]">
                    <Label className="text-xs">Description</Label>
                    <Input
                      value={item.description}
                      onChange={(e) =>
                        setCharges((prev) => {
                          const n = [...prev];
                          n[index] = { ...n[index], description: e.target.value };
                          return n;
                        })
                      }
                      className="bg-background mt-1"
                    />
                  </div>
                  <div className="w-24">
                    <Label className="text-xs">Qty</Label>
                    <Input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => updateCharge(index, 'quantity', parseInt(e.target.value) || 0)}
                      className="bg-background mt-1"
                    />
                  </div>
                  <div className="w-32">
                    <Label className="text-xs">Unit price (₹)</Label>
                    <Input
                      type="number"
                      min={0}
                      value={item.unitPrice}
                      onChange={(e) => updateCharge(index, 'unitPrice', parseInt(e.target.value) || 0)}
                      className="bg-background mt-1"
                    />
                  </div>
                  <div className="w-28 pt-6 font-medium">{formatCurrency(item.quantity * item.unitPrice)}</div>
                </div>
              ))}
            </div>
            <div className="flex justify-end border-t pt-4">
              <p className="text-lg font-bold text-foreground">Total: {formatCurrency(totalAmount)}</p>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <h4 className="font-medium text-foreground mb-2">Patient</h4>
              <p>{patientSlip?.studentName} — {patientSlip?.studentId}</p>
              <p className="text-sm text-muted-foreground">{patientSlip?.slipNumber}</p>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <h4 className="font-medium text-foreground mb-2">Admission</h4>
              <p>Ward: {ward || '—'}</p>
              <p className="text-sm text-muted-foreground">
                {admissionDate || '—'} to {dischargeDate || '—'}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <h4 className="font-medium text-foreground mb-2">Charges</h4>
              <ul className="space-y-1 text-sm">
                {charges.map((c, i) => (
                  <li key={i} className="flex justify-between">
                    <span>{c.description} × {c.quantity}</span>
                    <span>{formatCurrency(c.quantity * c.unitPrice)}</span>
                  </li>
                ))}
              </ul>
              <p className="font-bold text-foreground mt-2 pt-2 border-t">Total: {formatCurrency(totalAmount)}</p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Generate IPD Bill</h1>
          <p className="text-muted-foreground">Create an inpatient bill for a student.</p>
        </div>

        <FormStepper steps={ipdSteps} currentStep={currentStep} className="mb-6" />

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-light flex items-center justify-center">
                {currentStep === 1 && <User className="w-5 h-5 text-primary" />}
                {currentStep === 2 && <Building2 className="w-5 h-5 text-primary" />}
                {currentStep === 3 && <Wallet className="w-5 h-5 text-primary" />}
                {currentStep === 4 && <Receipt className="w-5 h-5 text-primary" />}
              </div>
              <div>
                <CardTitle>{ipdSteps[currentStep - 1].title}</CardTitle>
                <CardDescription>Step {currentStep} of 4</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>{renderStep()}</CardContent>
        </Card>

        <div className="flex justify-between">
          <Button variant="outline" onClick={handlePrevious} disabled={currentStep === 1} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Previous
          </Button>
          {currentStep < 4 ? (
            <Button
              className="btn-gradient-primary gap-2"
              onClick={handleNext}
              disabled={currentStep === 1 && !patientSlipId}
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              className="btn-gradient-primary gap-2"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Generating...' : 'Generate bill'}
              <CheckCircle className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
