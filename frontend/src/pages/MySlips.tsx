import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge, EmergencyBadge } from '@/components/ui/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { institutes, formatCurrency, formatDate } from '@/data/mockData';
import { MedicalSlip, SlipStatus } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import {
  Search,
  Filter,
  Eye,
  Download,
  Printer,
  FileText,
  Calendar,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function MySlips() {
  const { user } = useAuth();
  const [slips, setSlips] = useState<MedicalSlip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<SlipStatus | 'all'>('all');
  const [selectedSlip, setSelectedSlip] = useState<MedicalSlip | null>(null);

  const fetchSlips = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/slips/my', {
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
        description: 'Failed to fetch your medical slips.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSlips();
  }, [user]);

  const filteredSlips = slips.filter(slip => {
    const matchesSearch =
      slip.slipNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      slip.purpose.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || slip.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusCounts = {
    all: slips.length,
    pending: slips.filter(s => s.status === 'pending').length,
    approved: slips.filter(s => s.status === 'approved').length,
    rejected: slips.filter(s => s.status === 'rejected').length,
    used: slips.filter(s => s.status === 'used').length,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Medical Slips</h1>
          <p className="text-muted-foreground">View and track all your medical slip requests</p>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-2">
          {(['all', 'pending', 'approved', 'rejected', 'used'] as const).map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(status)}
              className={cn(
                'capitalize',
                statusFilter === status && 'btn-gradient-primary'
              )}
            >
              {status === 'all' ? 'All Slips' : status}
              <span className="ml-2 px-1.5 py-0.5 rounded-full bg-background/20 text-xs">
                {statusCounts[status]}
              </span>
            </Button>
          ))}
        </div>

        {/* Search and Filter */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by slip number or purpose..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                <SelectTrigger className="w-full sm:w-[180px] bg-popover">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="used">Used</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Slips List */}
        <div className="space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="py-24 text-center">
                <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
                <h3 className="text-lg font-semibold mb-2">Loading Slips</h3>
                <p className="text-muted-foreground">Please wait while we fetch your records...</p>
              </CardContent>
            </Card>
          ) : filteredSlips.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-lg font-semibold mb-2">No slips found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || statusFilter !== 'all'
                    ? 'Try adjusting your search or filter criteria'
                    : 'You haven\'t generated any medical slips yet'}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredSlips.map((slip) => (
              <Card key={slip.id} className="card-elevated hover:shadow-card-hover transition-all">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    {/* Slip Info */}
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary-light flex items-center justify-center flex-shrink-0">
                        <FileText className="w-6 h-6 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-foreground">{slip.slipNumber}</h3>
                          {slip.isEmergency && <EmergencyBadge />}
                          <StatusBadge status={slip.status} />
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 truncate max-w-md">
                          {slip.purpose}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(slip.date)}
                          </span>
                          <span>
                            {slip.serviceType === 'general_checkup' && 'General Checkup'}
                            {slip.serviceType === 'follow_up' && 'Follow Up'}
                            {slip.serviceType === 'other' && slip.otherServiceDescription}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Amount & Actions */}
                    <div className="flex items-center gap-4 lg:gap-6">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setSelectedSlip(slip)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="icon">
                          <Download className="w-4 h-4" />
                        </Button>

                      </div>
                    </div>
                  </div>

                  {/* Remarks (if rejected) */}
                  {slip.status === 'rejected' && slip.counselorRemarks && (
                    <div className="mt-4 p-3 rounded-lg bg-error-light border border-destructive/20">
                      <p className="text-sm text-destructive flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span><strong>Reason:</strong> {slip.counselorRemarks}</span>
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Slip Detail Modal */}
        <Dialog open={!!selectedSlip} onOpenChange={() => setSelectedSlip(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card">
            <DialogHeader>
              <DialogTitle>Slip Details</DialogTitle>
              <DialogDescription>
                {selectedSlip?.slipNumber} - {selectedSlip && formatDate(selectedSlip.date)}
              </DialogDescription>
            </DialogHeader>

            {selectedSlip && (
              <div className="slip-container">
                {/* Slip Header */}
                <div className="slip-header">
                  <h2 className="text-xl font-bold text-gray-800">{selectedSlip.institute}</h2>
                  <p className="text-sm text-gray-600">Student Medical Services</p>
                  <div className="flex justify-between items-center mt-4 text-sm">
                    <span><strong>Slip No:</strong> {selectedSlip.slipNumber}</span>
                    <span><strong>Date:</strong> {formatDate(selectedSlip.date)}</span>
                  </div>
                </div>

                {/* Student Details */}
                <div className="space-y-3 mb-6">
                  <h3 className="font-bold text-gray-800 border-b pb-1">Student Information</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="slip-field">
                      <span className="text-gray-600">Name:</span>{' '}
                      <strong>{selectedSlip.studentName}</strong>
                    </div>
                    <div className="slip-field">
                      <span className="text-gray-600">ID:</span>{' '}
                      <strong>{selectedSlip.studentId}</strong>
                    </div>
                    <div className="slip-field">
                      <span className="text-gray-600">Department:</span>{' '}
                      <strong>{selectedSlip.department}</strong>
                    </div>
                    <div className="slip-field">
                      <span className="text-gray-600">Mobile:</span>{' '}
                      <strong>{selectedSlip.studentMobile}</strong>
                    </div>
                  </div>
                </div>

                {/* Service Details */}
                <div className="space-y-3 mb-6">
                  <h3 className="font-bold text-gray-800 border-b pb-1">Service Details</h3>
                  <div className="space-y-2 text-sm">
                    <div className="slip-field">
                      <span className="text-gray-600">Purpose:</span>{' '}
                      <strong>{selectedSlip.purpose}</strong>
                    </div>
                    {selectedSlip.isEmergency && (
                      <div className="flex items-center gap-2 text-red-600 font-bold">
                        <AlertTriangle className="w-4 h-4" />
                        EMERGENCY CASE
                      </div>
                    )}
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center justify-center gap-4 mb-6">
                  <StatusBadge status={selectedSlip.status} />
                </div>

                {/* Signatures */}
                <div className="grid grid-cols-3 gap-4 text-center text-sm pt-6 border-t">
                  <div>
                    <div className="h-12 border-b border-gray-400 flex items-end justify-center pb-1">
                      <span className="font-serif italic">{selectedSlip.beneficiarySignature}</span>
                    </div>
                    <p className="mt-1 text-gray-600">Beneficiary</p>
                  </div>
                  <div>
                    <div className="h-12 border-b border-gray-400 flex items-end justify-center pb-1">
                      <span className="font-serif italic">{selectedSlip.counselorSignature || '-'}</span>
                    </div>
                    <p className="mt-1 text-gray-600">Counselor</p>
                  </div>
                  <div>
                    <div className="h-12 border-b border-gray-400 flex items-end justify-center pb-1">
                      <span className="font-serif italic">{selectedSlip.receptionistVerification || '-'}</span>
                    </div>
                    <p className="mt-1 text-gray-600">Receptionist</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4 justify-end mt-4">

              <Button className="gap-2 btn-gradient-primary">
                <Download className="w-4 h-4" />
                Download PDF
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
