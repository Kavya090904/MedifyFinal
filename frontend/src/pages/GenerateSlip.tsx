import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { FormStepper } from '@/components/ui/form-stepper';
import { BalanceCard } from '@/components/ui/balance-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { departments, institutes, generateSlipNumber, formatCurrency } from '@/data/mockData';
import { ServiceType } from '@/types';
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  User,
  Stethoscope,
  CheckCircle,
  AlertTriangle,
  Printer,
  Download,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';



export default function GenerateSlip() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const formSteps = [
    { id: 1, title: user?.role === 'counselor' ? 'Staff Info' : 'Student Info', description: 'Personal details' },
    { id: 2, title: 'Service Details', description: 'Medical service' },
    { id: 3, title: 'Review', description: 'Confirm & submit' },
  ];
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    institute: institutes[0],
    department: user?.department || '',
    studentName: user?.name || '',
    studentId: user?.studentId || '',
    studentMobile: user?.mobileNumber || '',
    serviceType: 'general_checkup' as ServiceType,
    otherServiceDescription: '',
    purpose: '',
    amountRequested: '',
    isEmergency: false,
    beneficiarySignature: '',
  });

  const totalBudget = 10000;
  const usedAmount = totalBudget - (user?.yearlyBalance || 7500);
  const remainingBalance = user?.yearlyBalance || 7500;
  const requestedAmount = parseInt(formData.amountRequested) || 0;
  const wouldExceedBalance = requestedAmount > remainingBalance;
  const slipNumber = generateSlipNumber();

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validatePhone = (phone: string) => {
    const phoneRegex = /^[0-9]{10}$/;
    return phoneRegex.test(phone.replace(/\D/g, ''));
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!validatePhone(formData.studentMobile)) {
        toast({
          title: 'Invalid Phone Number',
          description: 'Please enter a valid 10-digit mobile number.',
          variant: 'destructive',
        });
        return;
      }
      if (!formData.studentName || !formData.studentId || !formData.department) {
        toast({
          title: 'Missing Information',
          description: 'Please fill in all personal details.',
          variant: 'destructive',
        });
        return;
      }
    }
    if (currentStep < 3) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validatePhone(formData.studentMobile)) {
      toast({
        title: 'Invalid Phone Number',
        description: 'Please enter a valid 10-digit mobile number.',
        variant: 'destructive',
      });
      return;
    }

    if (wouldExceedBalance) {
      toast({
        title: 'Balance Exceeded',
        description: 'The requested amount exceeds your remaining balance.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/slips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          institute_id: institutes.indexOf(formData.institute),
          department_name: formData.department,
          student_name: formData.studentName,
          phone_no: formData.studentMobile,
          emergency_case: formData.isEmergency ? 'yes' : 'no',
          description: formData.purpose,
          service_type: formData.serviceType,
          counsellor_id: user?.assignedCounselorId || null,
          counsellor_name: 'Assigned Counselor'
        }),
      });

      if (response.ok) {
        setIsSubmitted(true);
        toast({
          title: 'Slip Generated Successfully!',
          description: `Slip has been submitted for approval.`,
        });
      } else {
        const data = await response.json();
        toast({
          title: 'Submission Failed',
          description: data.message || 'Failed to generate slip. Please try again.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Submit slip error:', error);
      toast({
        title: 'Network Error',
        description: 'Could not connect to the server. Please check your connection.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="institute">Institute</Label>
                <Select
                  value={formData.institute}
                  onValueChange={(value) => updateFormData('institute', value)}
                >
                  <SelectTrigger className="bg-popover">
                    <SelectValue placeholder="Select institute" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    {institutes.map((inst) => (
                      <SelectItem key={inst} value={inst}>
                        {inst}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select
                  value={formData.department}
                  onValueChange={(value) => updateFormData('department', value)}
                >
                  <SelectTrigger className="bg-popover">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    {departments.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="studentName">{user?.role === 'counselor' ? 'Staff Name' : 'Student Name'}</Label>
                <Input
                  id="studentName"
                  value={formData.studentName}
                  onChange={(e) => updateFormData('studentName', e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="studentId">{user?.role === 'counselor' ? 'Staff ID Number' : 'Student ID Number'}</Label>
                <Input
                  id="studentId"
                  value={formData.studentId}
                  onChange={(e) => updateFormData('studentId', e.target.value)}
                  placeholder="e.g., CS2023001"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="studentMobile">Mobile Number</Label>
              <Input
                id="studentMobile"
                value={formData.studentMobile}
                onChange={(e) => updateFormData('studentMobile', e.target.value)}
                placeholder="+91 XXXXX XXXXX"
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <Label>Nature of Service</Label>
              <RadioGroup
                value={formData.serviceType}
                onValueChange={(value) => updateFormData('serviceType', value as ServiceType)}
                className="grid gap-4 md:grid-cols-3"
              >
                <Label
                  htmlFor="general_checkup"
                  className={cn(
                    'flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all',
                    formData.serviceType === 'general_checkup'
                      ? 'border-primary bg-primary-light'
                      : 'border-border hover:border-primary/50'
                  )}
                >
                  <RadioGroupItem value="general_checkup" id="general_checkup" />
                  <div>
                    <p className="font-medium">General Checkup</p>
                    <p className="text-sm text-muted-foreground">Regular health examination</p>
                  </div>
                </Label>

                <Label
                  htmlFor="follow_up"
                  className={cn(
                    'flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all',
                    formData.serviceType === 'follow_up'
                      ? 'border-primary bg-primary-light'
                      : 'border-border hover:border-primary/50'
                  )}
                >
                  <RadioGroupItem value="follow_up" id="follow_up" />
                  <div>
                    <p className="font-medium">Follow Up</p>
                    <p className="text-sm text-muted-foreground">Continued treatment</p>
                  </div>
                </Label>

                <Label
                  htmlFor="other"
                  className={cn(
                    'flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all',
                    formData.serviceType === 'other'
                      ? 'border-primary bg-primary-light'
                      : 'border-border hover:border-primary/50'
                  )}
                >
                  <RadioGroupItem value="other" id="other" />
                  <div>
                    <p className="font-medium">Other Services</p>
                    <p className="text-sm text-muted-foreground">Specialized care</p>
                  </div>
                </Label>
              </RadioGroup>
            </div>

            {formData.serviceType === 'other' && (
              <div className="space-y-2 animate-slide-down">
                <Label htmlFor="otherService">Specify Other Service</Label>
                <Input
                  id="otherService"
                  value={formData.otherServiceDescription}
                  onChange={(e) => updateFormData('otherServiceDescription', e.target.value)}
                  placeholder="e.g., X-Ray, Blood Test, Specialist Consultation"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose / Reason for Visit</Label>
              <Textarea
                id="purpose"
                value={formData.purpose}
                onChange={(e) => updateFormData('purpose', e.target.value)}
                placeholder="Describe your symptoms or reason for seeking medical help..."
                rows={4}
              />
            </div>

            {/* Emergency Toggle */}
            <div className="flex items-center justify-between p-4 rounded-lg border-2 border-emergency/30 bg-emergency-light">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-emergency" />
                <div>
                  <p className="font-medium text-foreground">Emergency Case</p>
                  <p className="text-sm text-muted-foreground">
                    Toggle if this is a medical emergency
                  </p>
                </div>
              </div>
              <Switch
                checked={formData.isEmergency}
                onCheckedChange={(checked) => updateFormData('isEmergency', checked)}
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            {/* Balance Information */}
            <div className="mb-6">
              <BalanceCard totalBudget={totalBudget} usedAmount={usedAmount} className="max-w-md" />
            </div>
            <p className="text-sm text-muted-foreground">
              The amount will be determined by the receptionist and pharmacist based on the services provided.
            </p>
            <div className="space-y-2">
              <Label htmlFor="signature">Beneficiary Signature (Type your name)</Label>
              <Input
                id="signature"
                value={formData.beneficiarySignature}
                onChange={(e) => updateFormData('beneficiarySignature', e.target.value)}
                placeholder="Type your full name as signature"
                className="font-serif italic"
              />
              <p className="text-xs text-muted-foreground">
                By typing your name, you confirm all information provided is accurate.
              </p>
            </div>

            {/* Digital Slip Preview */}
            <div className="slip-container shadow-lg">
              {/* Slip Header */}
              <div className="slip-header">
                <h2 className="text-xl font-bold text-gray-800">{formData.institute}</h2>
                <p className="text-sm text-gray-600">Student Medical Services</p>
                <div className="flex justify-between items-center mt-4 text-sm">
                  <span><strong>Slip No:</strong> {slipNumber}</span>
                  <span><strong>Date:</strong> {new Date().toLocaleDateString('en-IN')}</span>
                </div>
              </div>

              {/* Student Details */}
              <div className="space-y-3 mb-6">
                <h3 className="font-bold text-gray-800 border-b pb-1">{user?.role === 'counselor' ? 'Staff Information' : 'Student Information'}</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="slip-field">
                    <span className="text-gray-600">Name:</span>{' '}
                    <strong>{formData.studentName}</strong>
                  </div>
                  <div className="slip-field">
                    <span className="text-gray-600">ID:</span>{' '}
                    <strong>{formData.studentId}</strong>
                  </div>
                  <div className="slip-field">
                    <span className="text-gray-600">Department:</span>{' '}
                    <strong>{formData.department}</strong>
                  </div>
                  <div className="slip-field">
                    <span className="text-gray-600">Mobile:</span>{' '}
                    <strong>{formData.studentMobile}</strong>
                  </div>
                </div>
              </div>

              {/* Service Details */}
              <div className="space-y-3 mb-6">
                <h3 className="font-bold text-gray-800 border-b pb-1">Service Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="slip-field">
                    <span className="text-gray-600">Nature of Service:</span>{' '}
                    <strong>
                      {formData.serviceType === 'general_checkup' && 'General Checkup'}
                      {formData.serviceType === 'follow_up' && 'Follow Up'}
                      {formData.serviceType === 'other' && formData.otherServiceDescription}
                    </strong>
                  </div>
                  <div className="slip-field">
                    <span className="text-gray-600">Purpose:</span>{' '}
                    <strong>{formData.purpose}</strong>
                  </div>
                  {formData.isEmergency && (
                    <div className="flex items-center gap-2 text-red-600 font-bold">
                      <AlertTriangle className="w-4 h-4" />
                      EMERGENCY CASE
                    </div>
                  )}
                </div>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-3 gap-4 text-center text-sm pt-6 border-t">
                <div>
                  <div className="h-12 border-b border-gray-400 flex items-end justify-center pb-1">
                    <span className="font-serif italic">{formData.beneficiarySignature}</span>
                  </div>
                  <p className="mt-1 text-gray-600">Beneficiary Signature</p>
                </div>
                <div>
                  <div className="h-12 border-b border-gray-400"></div>
                  <p className="mt-1 text-gray-600">Counselor Approval</p>
                </div>
                <div>
                  <div className="h-12 border-b border-gray-400"></div>
                  <p className="mt-1 text-gray-600">Receptionist Verification</p>
                </div>
              </div>
            </div>

            <div className="flex gap-4 justify-center no-print">

              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" />
                Download PDF
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (isSubmitted) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto text-center py-12 animate-scale-in">
          <div className="w-20 h-20 rounded-full bg-success-light mx-auto mb-6 flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-success" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Slip Generated Successfully!</h1>
          <p className="text-muted-foreground mb-2">
            Your medical slip <strong>{slipNumber}</strong> has been submitted.
          </p>
          <p className="text-muted-foreground mb-8">
            {formData.isEmergency
              ? 'As this is an emergency case, it will be reviewed immediately.'
              : 'It will be reviewed by a counselor within 24 hours.'}
          </p>
          <div className="flex gap-4 justify-center">
            <Button variant="outline" onClick={() => navigate('/my-slips')}>
              View My Slips
            </Button>
            <Button className="btn-gradient-primary" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Generate Requisition Slip</h1>
          <p className="text-muted-foreground">
            Fill in the details to request medical assistance
          </p>
        </div>

        {/* Stepper */}
        <FormStepper steps={formSteps} currentStep={currentStep} className="mb-8" />

        {/* Form Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-light flex items-center justify-center">
                {currentStep === 1 && <User className="w-5 h-5 text-primary" />}
                {currentStep === 2 && <Stethoscope className="w-5 h-5 text-primary" />}
                {currentStep === 3 && <FileText className="w-5 h-5 text-primary" />}
              </div>
              <div>
                <CardTitle>{formSteps[currentStep - 1].title}</CardTitle>
                <CardDescription>
                  Step {currentStep} of {formSteps.length}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {renderStepContent()}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </Button>

          {currentStep < 3 ? (
            <Button onClick={handleNext} className="gap-2 btn-gradient-primary">
              Next Step
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={wouldExceedBalance || isSubmitting || !formData.beneficiarySignature}
              className="gap-2 btn-gradient-primary"
            >
              {isSubmitting ? (
                'Submitting...'
              ) : (
                <>
                  Submit Slip
                  <CheckCircle className="w-4 h-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
