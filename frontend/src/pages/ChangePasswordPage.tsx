import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Loader2, KeyRound, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

export default function ChangePasswordPage() {
    const navigate = useNavigate();
    const { changePassword, isLoading, user } = useAuth();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (newPassword.length < 6) {
            toast.error('Password must be at least 6 characters long');
            return;
        }

        try {
            await changePassword(newPassword);
            toast.success('Password updated successfully!');
            navigate('/dashboard');
        } catch (error: any) {
            toast.error(error.message || 'Failed to update password');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary-light flex items-center justify-center p-6">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center">
                            <Activity className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-foreground">Medify</span>
                    </div>
                    <h1 className="text-2xl font-bold">Secure Your Account</h1>
                    <p className="text-muted-foreground">Since this is your first login, please set a new password.</p>
                </div>

                <Card className="border-0 shadow-xl overflow-hidden">
                    <div className="h-2 bg-gradient-to-r from-primary via-accent to-primary-dark" />
                    <CardHeader className="text-center pb-2">
                        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-2">
                            <KeyRound className="w-6 h-6 text-primary" />
                        </div>
                        <CardTitle>Update Password</CardTitle>
                        <CardDescription>
                            Enter a secure password for {user?.email}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="newPassword">New Password</Label>
                                <Input
                                    id="newPassword"
                                    type="password"
                                    placeholder="Enter new password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    className="h-11"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    className="h-11"
                                />
                            </div>

                            <div className="bg-muted/50 p-3 rounded-lg flex items-start gap-2 text-xs text-muted-foreground">
                                <ShieldCheck className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                                <p>Use at least 6 characters. A strong password helps protect your medical data.</p>
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-11 btn-gradient-primary mt-2 transition-all active:scale-95"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    'Set New Password'
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
