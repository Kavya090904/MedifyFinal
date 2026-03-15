import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { departments, institutes } from '@/data/mockData';
import { Activity, ArrowRight, Loader2, GraduationCap, UserCheck, Users, Pill, Calculator, Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UserRole } from '@/types';

import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export default function RegisterPage() {
    const navigate = useNavigate();
    const { register, isLoading } = useAuth();
    const [formData, setFormData] = useState({
        id: '',
        fullName: '',
        email: '',
        password: '',
        mobileNumber: '',
        department: '',
        institute: '',
        counselorName: '',
    });
    const [counselors, setCounselors] = useState<{ full_name: string }[]>([]);

    useEffect(() => {
        const fetchCounselors = async () => {
            if (formData.department) {
                try {
                    const response = await fetch(`http://localhost:5000/api/auth/counselors/public?department=${encodeURIComponent(formData.department)}`);
                    if (response.ok) {
                        const data = await response.json();
                        setCounselors(data.counselors);
                    }
                } catch (error) {
                    console.error('Failed to fetch counselors', error);
                }
            } else {
                setCounselors([]);
            }
            // Reset counselor name when department changes
            setFormData(prev => ({ ...prev, counselorName: '' }));
        };
        fetchCounselors();
    }, [formData.department]);

    const handleChange = (field: string, value: string) => {
        if (field === 'mobileNumber') {
            // Only allow numbers and limit to 10 digits
            const numericValue = value.replace(/\D/g, '');
            if (numericValue.length <= 10) {
                setFormData(prev => ({ ...prev, [field]: numericValue }));
            }
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await register(formData);
            toast.success('Registration successful! Please wait for counselor verification.');
            navigate('/');
        } catch (error: any) {
            toast.error(error.message || 'Registration failed');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary-light flex">
            {/* Left Side - Branding (Hidden on mobile) */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary to-primary-dark p-12 flex-col justify-between relative overflow-hidden text-white">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-white/20 blur-3xl" />
                    <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
                </div>

                <div className="relative">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <Activity className="w-7 h-7 text-white" />
                        </div>
                        <span className="text-2xl font-bold">Medify</span>
                    </div>
                    <p className="opacity-80 text-lg">
                        Create your account to access healthcare services
                    </p>
                </div>

                <div className="relative">
                    <h1 className="text-4xl font-bold leading-tight mb-6">
                        Join the Digital<br />Healthcare Platform
                    </h1>
                    <p className="opacity-80 text-lg max-w-md">
                        Register now to manage slips, expenses, and medical records seamlessly.
                    </p>
                </div>

                <div className="relative opacity-60 text-sm">
                    &copy; {new Date().getFullYear()} Medify. All rights reserved.
                </div>
            </div>

            {/* Right Side - Registration Form */}
            <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
                <div className="w-full max-w-lg py-8">
                    <div className="text-center mb-8 lg:hidden">
                        <div className="flex items-center justify-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center">
                                <Activity className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xl font-bold text-foreground">Medify</span>
                        </div>
                    </div>

                    <Card className="border-0 shadow-xl">
                        <CardHeader className="text-center pb-2">
                            <CardTitle className="text-2xl">Create Account</CardTitle>
                            <CardDescription>
                                Fill in your details to register
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">

                            <form onSubmit={handleRegister} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="id">ID Number (Student/Staff)</Label>
                                        <Input
                                            id="id"
                                            placeholder="e.g., CS2023001 or EMP001"
                                            value={formData.id}
                                            onChange={(e) => handleChange('id', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="fullName">Full Name</Label>
                                        <Input
                                            id="fullName"
                                            placeholder="John Doe"
                                            value={formData.fullName}
                                            onChange={(e) => handleChange('fullName', e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="john@example.com"
                                        value={formData.email}
                                        onChange={(e) => handleChange('email', e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="mobile">Mobile Number</Label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium z-10 select-none">
                                            +91
                                        </span>
                                        <Input
                                            id="mobile"
                                            type="tel"
                                            placeholder="Enter 10 digit mobile number"
                                            className="pl-12"
                                            value={formData.mobileNumber}
                                            onChange={(e) => handleChange('mobileNumber', e.target.value)}
                                            maxLength={10}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="department">Department</Label>
                                        <Select onValueChange={(val) => handleChange('department', val)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select Department" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {departments.map(dept => (
                                                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="institute">Institute</Label>
                                        <Select onValueChange={(val) => handleChange('institute', val)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select Institute" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {institutes.map(inst => (
                                                    <SelectItem key={inst} value={inst}>{inst}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="counselorName">Counselor Name</Label>
                                    <Select
                                        value={formData.counselorName}
                                        onValueChange={(val) => handleChange('counselorName', val)}
                                        disabled={!formData.department}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder={formData.department ? "Select Counselor" : "Select Department First"} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {counselors.map((counselor) => (
                                                <SelectItem key={counselor.full_name} value={counselor.full_name}>
                                                    {counselor.full_name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password">Password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="Create a password"
                                        value={formData.password}
                                        onChange={(e) => handleChange('password', e.target.value)}
                                        required
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-11 btn-gradient-primary mt-2"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <>
                                            Register
                                            <ArrowRight className="w-4 h-4 ml-2" />
                                        </>
                                    )}
                                </Button>
                            </form>

                            <div className="text-center text-sm">
                                <span className="text-muted-foreground">Already have an account? </span>
                                <Link to="/" className="text-primary font-semibold hover:underline">
                                    Sign In
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
