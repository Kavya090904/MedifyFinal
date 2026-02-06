import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { StatusBadge, EmergencyBadge } from '@/components/ui/status-badge';
import { StatsCard } from '@/components/ui/stats-card';
import { mockSlips, formatCurrency, formatDate } from '@/data/mockData';
import { MedicalSlip } from '@/types';
import { Search, UserPlus, Users, FileText, Calendar, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function PatientCheckin() {
  const [search, setSearch] = useState('');
  const [selectedSlip, setSelectedSlip] = useState<MedicalSlip | null>(null);
  const [triageNotes, setTriageNotes] = useState('');
  const [checkedIn, setCheckedIn] = useState(false);

  const approvedSlips = useMemo(() => mockSlips.filter((s) => s.status === 'approved'), []);
  const usedSlips = useMemo(() => mockSlips.filter((s) => s.status === 'used'), []);
  const queue = useMemo(() => [...approvedSlips, ...usedSlips], [approvedSlips, usedSlips]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return queue.filter(
      (s) =>
        !q ||
        s.studentName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.slipNumber.toLowerCase().includes(q)
    );
  }, [queue, search]);

  const handleCheckIn = () => {
    if (!selectedSlip) return;
    setCheckedIn(true);
    toast({
      title: 'Patient checked in',
      description: `${selectedSlip.studentName} (${selectedSlip.slipNumber}) has been checked in.`,
    });
  };

  const clearSelection = () => {
    setSelectedSlip(null);
    setTriageNotes('');
    setCheckedIn(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Patient Check-in</h1>
          <p className="text-muted-foreground">
            Search the queue, select a patient, add triage notes, and confirm check-in.
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <StatsCard
            title="In queue"
            value={queue.length}
            icon={Users}
            iconColor="primary"
          />
          <StatsCard
            title="Approved (awaiting check-in)"
            value={approvedSlips.length}
            icon={FileText}
            iconColor="warning"
          />
          <StatsCard
            title="Checked in today"
            value={usedSlips.length}
            icon={CheckCircle}
            iconColor="success"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Queue list */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  Today&apos;s queue
                </CardTitle>
                <CardDescription>
                  Approved slips and verified patients. Select one to check in.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, ID, or slip number..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                {filtered.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-40" />
                    <p className="font-medium text-foreground">No patients in queue</p>
                    <p className="text-sm">Verify slips first to add patients to the queue.</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {filtered.map((slip) => (
                      <div
                        key={slip.id}
                        onClick={() => { setSelectedSlip(slip); setCheckedIn(false); }}
                        className={cn(
                          'flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors',
                          selectedSlip?.id === slip.id
                            ? 'border-primary bg-primary-light/50'
                            : 'border-border hover:border-primary/30 hover:bg-muted/30'
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center flex-shrink-0">
                            <span className="text-sm font-medium text-primary">
                              {slip.studentName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{slip.studentName}</p>
                            <p className="text-sm text-muted-foreground">
                              {slip.studentId} • {slip.slipNumber}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {slip.isEmergency && <EmergencyBadge />}
                          <StatusBadge status={slip.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Check-in panel */}
          <div className="space-y-4">
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-primary" />
                  Check-in
                </CardTitle>
                <CardDescription>
                  {selectedSlip ? 'Add triage notes and confirm.' : 'Select a patient from the queue.'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!selectedSlip ? (
                  <div className="py-8 text-center text-muted-foreground">
                    <UserPlus className="w-12 h-12 mx-auto mb-3 opacity-40" />
                    <p className="text-sm">Select a patient from the list</p>
                  </div>
                ) : (
                  <>
                    <div className="rounded-lg border border-border bg-muted/30 p-4">
                      <p className="font-semibold text-foreground">{selectedSlip.studentName}</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedSlip.studentId} • {selectedSlip.department}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">{selectedSlip.slipNumber}</p>
                      <p className="text-sm mt-1">{selectedSlip.purpose}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <StatusBadge status={selectedSlip.status} />
                        {selectedSlip.isEmergency && <EmergencyBadge />}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Triage notes (optional)</Label>
                      <Textarea
                        placeholder="Vital signs, chief complaint, priority..."
                        value={triageNotes}
                        onChange={(e) => setTriageNotes(e.target.value)}
                        rows={3}
                        className="bg-background"
                      />
                    </div>
                    {!checkedIn ? (
                      <div className="flex gap-2">
                        <Button className="btn-gradient-primary flex-1" onClick={handleCheckIn}>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Confirm check-in
                        </Button>
                        <Button variant="outline" onClick={clearSelection}>
                          Clear
                        </Button>
                      </div>
                    ) : (
                      <div className="rounded-lg bg-success-light border border-success/20 p-4 text-center">
                        <CheckCircle className="w-8 h-8 mx-auto mb-2 text-success" />
                        <p className="font-medium text-foreground">Checked in</p>
                        <Button variant="outline" size="sm" className="mt-2" onClick={clearSelection}>
                          Check in another
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
