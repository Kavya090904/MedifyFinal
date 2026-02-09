import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { mockSlips, departments, formatCurrency, formatDate } from '@/data/mockData';
import { StatusBadge, EmergencyBadge } from '@/components/ui/status-badge';
import { MedicalSlip } from '@/types';
import { Search, User, FileText, CheckCircle, XCircle, Eye, AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

type SlipStatusFilter = 'all' | 'pending' | 'approved' | 'rejected' | 'used';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function StudentSearch() {
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<SlipStatusFilter>('all');
  const [selectedSlip, setSelectedSlip] = useState<MedicalSlip | null>(null);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [slips, setSlips] = useState<MedicalSlip[]>([]);
  const [isLoadingSlips, setIsLoadingSlips] = useState(true);

  const fetchSlips = async () => {
    setIsLoadingSlips(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/slips/all`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        // Map backend data to frontend model
        const mappedSlips: MedicalSlip[] = data.slips.map((s: any) => ({
          id: s.slip_no.toString(),
          slipNumber: `SLP-${new Date(s.date).getFullYear()}-${s.slip_no.toString().padStart(4, '0')}`,
          date: s.date,
          studentId: s.student_id, // This is UUID, ideally we'd have the alphanumeric ID
          studentName: s.student_name,
          studentMobile: s.phone_no,
          department: s.department_name,
          institute: s.institute_id?.toString() || '',
          serviceType: s.service_type,
          purpose: s.description,
          amountRequested: 0,
          isEmergency: s.emergency_case === 'yes',
          status: s.approval_status,
          counselorRemarks: s.remarks,
          createdAt: s.created_at,
          updatedAt: s.updated_at
        }));
        setSlips(mappedSlips);
      }
    } catch (error) {
      console.error('Error fetching slips:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch slips.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingSlips(false);
    }
  };

  useEffect(() => {
    fetchSlips();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return slips.filter((s) => {
      const matchSearch =
        !q ||
        s.studentName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.slipNumber.toLowerCase().includes(q);
      const matchDept = departmentFilter === 'all' || s.department === departmentFilter;
      const matchStatus =
        statusFilter === 'all' || s.status === statusFilter;
      return matchSearch && matchDept && matchStatus;
    });
  }, [slips, search, departmentFilter, statusFilter]);

  const stats = useMemo(() => {
    const pending = filtered.filter((s) => s.status === 'pending').length;
    const approved = filtered.filter((s) => s.status === 'approved' || s.status === 'used').length;
    const rejected = filtered.filter((s) => s.status === 'rejected').length;
    return { total: filtered.length, pending, approved, rejected };
  }, [filtered]);

  const handleApprove = async () => {
    if (!selectedSlip) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/slips/${selectedSlip.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          approval_status: 'approved'
        })
      });

      if (response.ok) {
        toast({ title: 'Slip approved', description: `${selectedSlip.slipNumber} has been approved.` });
        fetchSlips();
      } else {
        throw new Error('Failed to approve slip');
      }
    } catch (error) {
      console.error('Approve error:', error);
      toast({
        title: 'Error',
        description: 'Failed to approve slip.',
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
      const response = await fetch(`${API_URL}/slips/${selectedSlip.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          approval_status: 'rejected',
          remarks: rejectReason
        })
      });

      if (response.ok) {
        toast({
          title: 'Slip rejected',
          description: `${selectedSlip.slipNumber} has been rejected.`,
          variant: 'destructive',
        });
        fetchSlips();
      } else {
        throw new Error('Failed to reject slip');
      }
    } catch (error) {
      console.error('Reject error:', error);
      toast({
        title: 'Error',
        description: 'Failed to reject slip.',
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
          <h1 className="text-2xl font-bold text-foreground">Student Search</h1>
          <p className="text-muted-foreground">
            Search students by name, ID, or slip number. View and manage their requisition slips.
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="card-elevated">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary-light flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Results</p>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-elevated">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-warning-light flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-foreground">{stats.pending}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-elevated">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-success-light flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Approved / Used</p>
                <p className="text-2xl font-bold text-foreground">{stats.approved}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-elevated">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Rejected</p>
                <p className="text-2xl font-bold text-foreground">{stats.rejected}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search & filters */}
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by student name, ID, or slip number..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-full sm:w-[180px] bg-background">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All departments</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as SlipStatusFilter)}>
                <SelectTrigger className="w-full sm:w-[160px] bg-background">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="used">Used</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {filtered.length} slip{filtered.length !== 1 ? 's' : ''} found
            </p>
          </CardContent>
        </Card>

        {/* Results */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Slip results
            </CardTitle>
            <CardDescription>
              Click View to see full slip details. Approve or Reject pending slips.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingSlips ? (
              <div className="py-12 text-center text-muted-foreground">
                <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin opacity-40" />
                <p>Loading slips...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <Search className="w-12 h-12 mx-auto mb-4 opacity-40" />
                <p className="text-lg font-semibold text-foreground">No slips found</p>
                <p className="text-sm">Try adjusting search or filters.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((slip) => (
                  <div
                    key={slip.id}
                    className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-4 rounded-lg border border-border hover:border-primary/30 transition-colors bg-card"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-medium text-primary">
                          {slip.studentName
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-foreground">{slip.studentName}</p>
                          <Badge variant="secondary" className="text-xs">
                            {slip.studentId}
                          </Badge>
                          {slip.isEmergency && <EmergencyBadge />}
                          <StatusBadge status={slip.status} />
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {slip.department} • {slip.slipNumber}
                        </p>
                        <p className="text-sm text-muted-foreground line-clamp-2">{slip.purpose}</p>
                        <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                          <span>{formatDate(slip.date)}</span>
                          <span>{formatCurrency(slip.amountRequested)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedSlip(slip)}
                        className="gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </Button>
                      {slip.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            className="btn-gradient-primary gap-1"
                            onClick={() => {
                              setSelectedSlip(slip);
                              setShowApproveDialog(true);
                            }}
                          >
                            <CheckCircle className="w-4 h-4" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive hover:bg-destructive hover:text-destructive-foreground gap-1"
                            onClick={() => {
                              setSelectedSlip(slip);
                              setShowRejectDialog(true);
                            }}
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* View slip dialog (simple summary) */}
        <Dialog open={!!selectedSlip && !showApproveDialog && !showRejectDialog} onOpenChange={(open) => !open && setSelectedSlip(null)}>
          <DialogContent className="bg-card max-w-lg">
            <DialogHeader>
              <DialogTitle>Slip details</DialogTitle>
              <DialogDescription>{selectedSlip?.slipNumber}</DialogDescription>
            </DialogHeader>
            {selectedSlip && (
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <span className="text-muted-foreground">Student</span>
                  <span className="font-medium">{selectedSlip.studentName}</span>
                  <span className="text-muted-foreground">ID</span>
                  <span className="font-medium">{selectedSlip.studentId}</span>
                  <span className="text-muted-foreground">Department</span>
                  <span className="font-medium">{selectedSlip.department}</span>
                  <span className="text-muted-foreground">Purpose</span>
                  <span className="font-medium line-clamp-2">{selectedSlip.purpose}</span>
                  <span className="text-muted-foreground">Status</span>
                  <StatusBadge status={selectedSlip.status} />
                </div>
                <div className="pt-2 flex gap-2">
                  <Link to="/pending-approvals">
                    <Button variant="outline" size="sm">Go to Pending Approvals</Button>
                  </Link>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Approve dialog */}
        <Dialog
          open={showApproveDialog}
          onOpenChange={(open) => {
            setShowApproveDialog(open);
            if (!open) setSelectedSlip(null);
          }}
        >
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle>Approve slip</DialogTitle>
              <DialogDescription>
                Approve slip {selectedSlip?.slipNumber} for {selectedSlip?.studentName}?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowApproveDialog(false)}>Cancel</Button>
              <Button className="btn-gradient-primary" onClick={handleApprove}>Approve</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Reject dialog */}
        <Dialog
          open={showRejectDialog}
          onOpenChange={(open) => {
            setShowRejectDialog(open);
            if (!open) {
              setSelectedSlip(null);
              setRejectReason('');
            }
          }}
        >
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle>Reject slip</DialogTitle>
              <DialogDescription>
                Reject slip {selectedSlip?.slipNumber}? Optionally add a reason.
              </DialogDescription>
            </DialogHeader>
            <Input
              placeholder="Reason for rejection (optional)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="bg-background"
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => { setShowRejectDialog(false); setRejectReason(''); }}>Cancel</Button>
              <Button
                variant="destructive"
                onClick={handleReject}
              >
                Reject
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div >
    </DashboardLayout >
  );
}
