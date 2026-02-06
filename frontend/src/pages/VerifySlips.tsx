import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { StatusBadge, EmergencyBadge } from '@/components/ui/status-badge';
import { StatsCard } from '@/components/ui/stats-card';
import {
  mockSlips,
  mockPrescriptions,
  mockBills,
  departments,
  institutes,
  formatCurrency,
  formatDate,
} from '@/data/mockData';
import {
  FileSearch,
  Search,
  CheckCircle,
  UserPlus,
  Wallet,
  FileText,
  Calendar,
  User,
  Stethoscope,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const YEARLY_BUDGET = 10000;

export default function VerifySlips() {
  const [studentIdSearch, setStudentIdSearch] = useState('');
  const [verified, setVerified] = useState(false);
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [allowedForTreatment, setAllowedForTreatment] = useState(false);
  const [addPatientForm, setAddPatientForm] = useState({
    studentId: '',
    studentName: '',
    studentMobile: '',
    department: '',
    institute: institutes[0],
  });

  const approvedSlips = useMemo(() => mockSlips.filter((s) => s.status === 'approved'), []);
  const usedSlips = useMemo(() => mockSlips.filter((s) => s.status === 'used'), []);

  // Search by Student ID only. If they have generated a requisition slip before, we find them.
  const lookupSlip = useMemo(() => {
    const q = studentIdSearch.trim().toLowerCase();
    if (!q) return null;
    return mockSlips.find((s) => s.studentId.toLowerCase() === q) ?? null;
  }, [studentIdSearch]);

  const studentSlips = useMemo(() => {
    if (!lookupSlip) return [];
    return mockSlips.filter((s) => s.studentId === lookupSlip.studentId);
  }, [lookupSlip]);

  const studentPrescriptions = useMemo(() => {
    if (!lookupSlip) return [];
    const slipIds = studentSlips.map((s) => s.id);
    return mockPrescriptions.filter((p) => slipIds.includes(p.slipId));
  }, [lookupSlip, studentSlips]);

  const studentBills = useMemo(() => {
    if (!lookupSlip) return [];
    const slipIds = studentSlips.map((s) => s.id);
    return mockBills.filter((b) => slipIds.includes(b.slipId));
  }, [lookupSlip, studentSlips]);

  const treatmentsTaken = studentSlips.filter((s) => s.status === 'used').length;
  const hasTreatmentBefore = treatmentsTaken > 0;
  const totalSpent = studentBills.reduce((sum, b) => sum + b.totalAmount, 0);
  const walletBalance = YEARLY_BUDGET - totalSpent;

  const handleVerify = () => {
    if (!lookupSlip) {
      toast({ title: 'Slip not found', description: 'Enter a valid slip number or student ID.', variant: 'destructive' });
      return;
    }
    if (lookupSlip.status !== 'approved') {
      toast({
        title: lookupSlip.status === 'used' ? 'Already verified' : 'Slip not approved',
        description: lookupSlip.status === 'used' ? 'This slip was already marked as used.' : 'Only approved slips can be verified.',
        variant: 'destructive',
      });
      return;
    }
    setVerified(true);
    toast({ title: 'Slip verified', description: `${lookupSlip.slipNumber} marked as used.` });
  };

  const handleAddPatientAndAllowTreatment = () => {
    if (!addPatientForm.studentId.trim() || !addPatientForm.studentName.trim()) {
      toast({ title: 'Fill required fields', description: 'Student ID and Name are required.', variant: 'destructive' });
      return;
    }
    setAllowedForTreatment(true);
    toast({
      title: 'Added and allowed for treatment',
      description: `${addPatientForm.studentName} (${addPatientForm.studentId}) has been added and is allowed for treatment.`,
    });
  };

  const closeAddPatient = () => {
    setShowAddPatient(false);
    setAllowedForTreatment(false);
    setAddPatientForm({ studentId: '', studentName: '', studentMobile: '', department: '', institute: institutes[0] });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Verify Slips</h1>
          <p className="text-muted-foreground">
            Search by Student ID. If they have generated a requisition slip before, their ID and details will show; else add them by ID and allow for treatment.
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <StatsCard
            title="Slips to verify"
            value={approvedSlips.length}
            icon={FileSearch}
            iconColor="warning"
          />
          <StatsCard title="Verified today" value={usedSlips.length} icon={CheckCircle} iconColor="success" />
          <StatsCard
            title="Ready for check-in"
            value={approvedSlips.length + usedSlips.length}
            icon={UserPlus}
            iconColor="primary"
          />
        </div>

        {/* Verify by Student ID only */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5 text-primary" />
              Search by Student ID
            </CardTitle>
            <CardDescription>
              Enter Student ID. If they have generated a requisition slip before, their ID, treatments, and wallet will show. Otherwise add them by ID and allow for treatment.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Student ID (e.g. CS2023001)..."
                  value={studentIdSearch}
                  onChange={(e) => setStudentIdSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setStudentIdSearch('');
                  setVerified(false);
                  setShowAddPatient(false);
                  setAllowedForTreatment(false);
                }}
              >
                Clear
              </Button>
            </div>

            {!lookupSlip && studentIdSearch.trim() && !showAddPatient && (
              <div className="rounded-lg border border-dashed border-border bg-muted/30 p-6 text-center">
                <UserPlus className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="font-medium text-foreground">No student found with this ID</p>
                <p className="text-sm text-muted-foreground mb-4">
                  This student has not generated a requisition slip before. Add them by ID and allow for treatment.
                </p>
                <Button
                  className="btn-gradient-primary"
                  onClick={() => {
                    setAddPatientForm((p) => ({ ...p, studentId: studentIdSearch.trim() }));
                    setShowAddPatient(true);
                  }}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add by ID and allow for treatment
                </Button>
              </div>
            )}

            {lookupSlip && (
              <div className="space-y-4 rounded-lg border border-border bg-card p-4">
                {/* Patient summary: ID, treatments, wallet */}
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-border bg-background p-4">
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <User className="w-4 h-4" /> Student ID
                    </p>
                    <p className="font-semibold text-foreground mt-1">{lookupSlip.studentId}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">{lookupSlip.studentName}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background p-4">
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Stethoscope className="w-4 h-4" /> Treatments taken
                    </p>
                    <p className="font-semibold text-foreground mt-1">{treatmentsTaken} visit{treatmentsTaken !== 1 ? 's' : ''}</p>
                    <p className="text-xs text-muted-foreground">Slips used: {studentSlips.filter((s) => s.status === 'used').length}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-primary-light/50 p-4">
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Wallet className="w-4 h-4" /> Wallet (yearly balance)
                    </p>
                    <p className="font-semibold text-foreground mt-1">{formatCurrency(walletBalance)}</p>
                    <p className="text-xs text-muted-foreground">
                      Spent: {formatCurrency(totalSpent)} / {formatCurrency(YEARLY_BUDGET)}
                    </p>
                  </div>
                </div>

                {hasTreatmentBefore && (
                  <>
                    <div>
                      <h4 className="font-medium text-foreground mb-2">Previous treatments (slips)</h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {studentSlips.map((s) => (
                          <div
                            key={s.id}
                            className="flex items-center justify-between text-sm p-2 rounded-lg bg-muted/50"
                          >
                            <span className="font-medium">{s.slipNumber}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">{formatDate(s.date)}</span>
                              <StatusBadge status={s.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    {studentPrescriptions.length > 0 && (
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Prescriptions on record</h4>
                        <div className="space-y-2 max-h-32 overflow-y-auto">
                          {studentPrescriptions.map((p) => (
                            <div key={p.id} className="text-sm p-2 rounded-lg bg-muted/50">
                              <span className="font-medium">{p.diagnosis}</span>
                              <span className="text-muted-foreground ml-2">— {p.doctorName}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Current slip and Verify */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    <span className="font-medium">{lookupSlip.slipNumber}</span>
                    <Badge variant="secondary">{lookupSlip.purpose}</Badge>
                    {lookupSlip.isEmergency && <EmergencyBadge />}
                    <StatusBadge status={lookupSlip.status} />
                  </div>
                  {lookupSlip.status === 'approved' && (
                    <Button className="btn-gradient-primary" onClick={handleVerify} disabled={verified}>
                      {verified ? (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Verified
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Mark as used (Verify)
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Add patient form */}
        {showAddPatient && (
          <Card className="card-elevated border-primary/30">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-primary" />
                  Add new patient
                </CardTitle>
                <CardDescription>Register a patient who is not in the system yet.</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setShowAddPatient(false)}>
                Cancel
              </Button>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Student ID</Label>
                <Input
                  value={addPatientForm.studentId}
                  onChange={(e) => setAddPatientForm((p) => ({ ...p, studentId: e.target.value }))}
                  placeholder="e.g. CS2023001"
                />
              </div>
              <div className="space-y-2">
                <Label>Full name</Label>
                <Input
                  value={addPatientForm.studentName}
                  onChange={(e) => setAddPatientForm((p) => ({ ...p, studentName: e.target.value }))}
                  placeholder="Student name"
                />
              </div>
              <div className="space-y-2">
                <Label>Mobile</Label>
                <Input
                  value={addPatientForm.studentMobile}
                  onChange={(e) => setAddPatientForm((p) => ({ ...p, studentMobile: e.target.value }))}
                  placeholder="+91 ..."
                />
              </div>
              <div className="space-y-2">
                <Label>Department</Label>
                <Input
                  value={addPatientForm.department}
                  onChange={(e) => setAddPatientForm((p) => ({ ...p, department: e.target.value }))}
                  placeholder="Department"
                />
              </div>
            </CardContent>
            <CardContent className="pt-0">
              <Button className="btn-gradient-primary" onClick={handleAddPatient}>
                Add patient
              </Button>
            </CardContent>
          </Card>
        )}

        {/* List of approved slips (quick access) */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>Approved slips (awaiting verification)</CardTitle>
            <CardDescription>Click on a slip number to paste it in the search above.</CardDescription>
          </CardHeader>
          <CardContent>
            {approvedSlips.length === 0 ? (
              <p className="text-center py-6 text-muted-foreground">No approved slips at the moment.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {approvedSlips.map((s) => (
                  <Button
                    key={s.id}
                    variant="outline"
                    size="sm"
                    onClick={() => setSlipIdOrNumber(s.slipNumber)}
                    className="gap-1"
                  >
                    <FileText className="w-4 h-4" />
                    {s.slipNumber}
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
