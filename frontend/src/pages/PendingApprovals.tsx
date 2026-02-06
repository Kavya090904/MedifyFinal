import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge, EmergencyBadge } from '@/components/ui/status-badge';
import { StatsCard } from '@/components/ui/stats-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { MedicalSlip, SlipStatus } from '@/types';
import { institutes, formatCurrency, formatDate } from '@/data/mockData';
import {
  Search,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Eye,
  History,
  FileText,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function PendingApprovals() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSlip, setSelectedSlip] = useState<MedicalSlip | null>(null);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [slips, setSlips] = useState<MedicalSlip[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSlips = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/slips/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        const mappedSlips = data.slips.map((s: any) => ({
          id: s.slip_no.toString(),
          slipNumber: `SLIP-${s.slip_no.toString().padStart(4, '0')}`,
          date: s.date,
          studentId: s.student_id,
          studentName: s.student_name,
          studentMobile: s.phone_no,
          department: s.department_name,
          institute: institutes[s.institute_id] || 'Medical Institute',
          serviceType: s.service_type,
          purpose: s.description,
          amountRequested: 0,
          isEmergency: s.emergency_case === 'yes',
          status: s.approval_status as SlipStatus,
          createdAt: s.created_at,
          updatedAt: s.updated_at,
          beneficiarySignature: s.student_name,
          counselorName: s.counsellor_name,
        }));
        setSlips(mappedSlips);
      }
    } catch (error) {
      console.error('Fetch slips error:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch pending slips.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSlips();
  }, [user]);

  const pendingSlips = slips.filter(s => s.status === 'pending');
  const emergencySlips = pendingSlips.filter(s => s.isEmergency);
  const regularSlips = pendingSlips.filter(s => !s.isEmergency);

  const filteredSlips = pendingSlips.filter(slip =>
    slip.slipNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    slip.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    slip.studentId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleApprove = async () => {
    if (!selectedSlip) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/slips/${selectedSlip.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          approval_status: 'approved'
        }),
      });

      if (response.ok) {
        setSlips(prev => prev.map(slip =>
          slip.id === selectedSlip.id
            ? { ...slip, status: 'approved' as const, counselorApprovalDate: new Date().toISOString() }
            : slip
        ));

        toast({
          title: 'Slip Approved',
          description: `Slip ${selectedSlip.slipNumber} has been approved.`,
        });
      } else {
        const errorData = await response.json();
        toast({
          title: 'Approval Failed',
          description: errorData.message || 'Failed to approve slip.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Approve slip error:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setShowApproveDialog(false);
      setSelectedSlip(null);
    }
  };

  const handleReject = async () => {
    if (!selectedSlip || !rejectReason.trim()) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/slips/${selectedSlip.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          approval_status: 'rejected',
          remarks: rejectReason
        }),
      });

      if (response.ok) {
        setSlips(prev => prev.map(slip =>
          slip.id === selectedSlip.id
            ? { ...slip, status: 'rejected' as const, counselorRemarks: rejectReason }
            : slip
        ));

        toast({
          title: 'Slip Rejected',
          description: `Slip ${selectedSlip.slipNumber} has been rejected.`,
          variant: 'destructive',
        });
      } else {
        const errorData = await response.json();
        toast({
          title: 'Rejection Failed',
          description: errorData.message || 'Failed to reject slip.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Reject slip error:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setShowRejectDialog(false);
      setRejectReason('');
      setSelectedSlip(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pending Approvals</h1>
          <p className="text-muted-foreground">Review and approve student medical slips</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <StatsCard
            title="Total Pending"
            value={pendingSlips.length}
            icon={Clock}
            iconColor="warning"
          />
          <StatsCard
            title="Emergency Cases"
            value={emergencySlips.length}
            icon={AlertTriangle}
            iconColor="emergency"
          />
          <StatsCard
            title="Regular Requests"
            value={regularSlips.length}
            icon={FileText}
            iconColor="info"
          />
        </div>

        {/* Emergency Cases */}
        {emergencySlips.length > 0 && (
          <Card className="border-emergency/30 bg-emergency-light/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emergency">
                <AlertTriangle className="w-5 h-5" />
                Emergency Cases - Priority Review
              </CardTitle>
              <CardDescription>
                These cases require immediate attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {emergencySlips.map((slip) => (
                  <SlipCard
                    key={slip.id}
                    slip={slip}
                    onView={() => setSelectedSlip(slip)}
                    onApprove={() => {
                      setSelectedSlip(slip);
                      setShowApproveDialog(true);
                    }}
                    onReject={() => {
                      setSelectedSlip(slip);
                      setShowRejectDialog(true);
                    }}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by slip number, student name, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* All Pending Slips */}
        <Card>
          <CardHeader>
            <CardTitle>All Pending Requests</CardTitle>
            <CardDescription>
              {filteredSlips.length} slip{filteredSlips.length !== 1 ? 's' : ''} awaiting review
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
                <h3 className="text-lg font-semibold">Loading slips...</h3>
              </div>
            ) : filteredSlips.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="w-12 h-12 mx-auto mb-4 text-success" />
                <h3 className="text-lg font-semibold">All caught up!</h3>
                <p className="text-muted-foreground">No pending slips to review</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSlips.map((slip) => (
                  <SlipCard
                    key={slip.id}
                    slip={slip}
                    onView={() => setSelectedSlip(slip)}
                    onApprove={() => {
                      setSelectedSlip(slip);
                      setShowApproveDialog(true);
                    }}
                    onReject={() => {
                      setSelectedSlip(slip);
                      setShowRejectDialog(true);
                    }}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Approve Dialog */}
        <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle>Approve Medical Slip</DialogTitle>
              <DialogDescription>
                Are you sure you want to approve slip {selectedSlip?.slipNumber}?
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                <p><strong>Student:</strong> {selectedSlip?.studentName}</p>
                <p><strong>Amount:</strong> {selectedSlip && formatCurrency(selectedSlip.amountRequested)}</p>
                <p><strong>Purpose:</strong> {selectedSlip?.purpose}</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleApprove} className="btn-gradient-primary">
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve Slip
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Reject Dialog */}
        <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle>Reject Medical Slip</DialogTitle>
              <DialogDescription>
                Please provide a reason for rejecting slip {selectedSlip?.slipNumber}
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                <p><strong>Student:</strong> {selectedSlip?.studentName}</p>
                <p><strong>Amount:</strong> {selectedSlip && formatCurrency(selectedSlip.amountRequested)}</p>
              </div>
              <Textarea
                placeholder="Enter reason for rejection..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={4}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={!rejectReason.trim()}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Reject Slip
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Detail Dialog */}
        <Dialog open={!!selectedSlip && !showApproveDialog && !showRejectDialog} onOpenChange={() => setSelectedSlip(null)}>
          <DialogContent className="max-w-2xl bg-card">
            <DialogHeader>
              <DialogTitle>Slip Details</DialogTitle>
              <DialogDescription>
                {selectedSlip?.slipNumber}
              </DialogDescription>
            </DialogHeader>
            {selectedSlip && (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-primary-light flex items-center justify-center">
                    <User className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{selectedSlip.studentName}</h3>
                    <p className="text-muted-foreground">{selectedSlip.department} • {selectedSlip.studentId}</p>
                  </div>
                  {selectedSlip.isEmergency && <EmergencyBadge />}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <p className="text-sm text-muted-foreground">Requested Amount</p>
                    <p className="text-2xl font-bold">{formatCurrency(selectedSlip.amountRequested)}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="text-2xl font-bold">{formatDate(selectedSlip.date)}</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Purpose / Reason</h4>
                  <p className="text-muted-foreground">{selectedSlip.purpose}</p>
                </div>

                <div className="flex gap-4">
                  <Button variant="outline" className="flex-1 gap-2">
                    <History className="w-4 h-4" />
                    View History
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 gap-2 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                    onClick={() => {
                      setShowRejectDialog(true);
                    }}
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </Button>
                  <Button
                    className="flex-1 gap-2 btn-gradient-primary"
                    onClick={() => {
                      setShowApproveDialog(true);
                    }}
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

interface SlipCardProps {
  slip: MedicalSlip;
  onView: () => void;
  onApprove: () => void;
  onReject: () => void;
}

function SlipCard({ slip, onView, onApprove, onReject }: SlipCardProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-4 rounded-lg border border-border hover:border-primary/30 transition-colors">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-primary-light flex items-center justify-center">
          <span className="text-sm font-medium text-primary">
            {slip.studentName.split(' ').map(n => n[0]).join('')}
          </span>
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-medium">{slip.studentName}</h3>
            {slip.isEmergency && <EmergencyBadge />}
          </div>
          <p className="text-sm text-muted-foreground">
            {slip.department} • {slip.slipNumber}
          </p>
          <p className="text-sm text-muted-foreground truncate max-w-md">
            {slip.purpose}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-xl font-bold">{formatCurrency(slip.amountRequested)}</p>
          <p className="text-sm text-muted-foreground">{formatDate(slip.date)}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={onView}>
            <Eye className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
            onClick={onReject}
          >
            <XCircle className="w-4 h-4" />
          </Button>
          <Button size="sm" className="btn-gradient-primary" onClick={onApprove}>
            <CheckCircle className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
