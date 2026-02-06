import { useEffect, useMemo, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';
import type { UserRole } from '@/types';
import { cn } from '@/lib/utils';
import {
  Bell,
  KeyRound,
  Mail,
  Palette,
  Shield,
  Smartphone,
  User as UserIcon,
  Wand2,
} from 'lucide-react';

type ThemePref = 'system' | 'light' | 'dark';

const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Student',
  counselor: 'Counselor',
  receptionist: 'Receptionist',
  doctor: 'Doctor',
  pharmacist: 'Pharmacist',
  accountant: 'Accountant',
  hod: 'HOD',
  admin: 'Admin',
};

function applyTheme(pref: ThemePref) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  const shouldBeDark = pref === 'dark' || (pref === 'system' && prefersDark);
  root.classList.toggle('dark', shouldBeDark);
  localStorage.setItem('theme', pref);
  window.dispatchEvent(new Event('themechange'));
}

function getStoredTheme(): ThemePref {
  const v = localStorage.getItem('theme');
  if (v === 'light' || v === 'dark' || v === 'system') return v;
  return 'system';
}

export default function Settings() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('profile');

  // Profile (local UI state only)
  const [fullName, setFullName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.mobileNumber ?? '');
  const [department, setDepartment] = useState(user?.department ?? '');
  const [bio, setBio] = useState('');

  // Preferences
  const [themePref, setThemePref] = useState<ThemePref>('system');
  const [compactMode, setCompactMode] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Notifications
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [emergencyAlerts, setEmergencyAlerts] = useState(true);

  // Security
  const [twoFactor, setTwoFactor] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Role-specific (UI only)
  const [autoOpenEmergency, setAutoOpenEmergency] = useState(true); // counselor
  const [defaultApprovalDays, setDefaultApprovalDays] = useState('2'); // counselor/hod
  const [defaultPrintCopies, setDefaultPrintCopies] = useState('1'); // receptionist/pharmacist
  const [lowStockThreshold, setLowStockThreshold] = useState('10'); // pharmacist
  const [exportFormat, setExportFormat] = useState<'csv' | 'xlsx'>('csv'); // accountant
  const [reportCadence, setReportCadence] = useState<'weekly' | 'monthly'>('monthly'); // hod

  const roleLabel = useMemo(() => {
    if (!user) return '';
    return ROLE_LABELS[user.role];
  }, [user]);

  useEffect(() => {
    // Re-sync on user changes (e.g., login role switch).
    setFullName(user?.name ?? '');
    setEmail(user?.email ?? '');
    setPhone(user?.mobileNumber ?? '');
    setDepartment(user?.department ?? '');
  }, [user]);

  useEffect(() => {
    const initial = getStoredTheme();
    setThemePref(initial);
    applyTheme(initial);

    const onThemeChange = () => setThemePref(getStoredTheme());
    window.addEventListener('themechange', onThemeChange);
    return () => window.removeEventListener('themechange', onThemeChange);
  }, []);

  // When student, don't leave active tab on hidden Appearance or Role


  const onSave = () => {
    toast({
      title: 'Settings saved',
      description: 'Your preferences were saved for this session (demo UI).',
    });
  };

  const onChangePassword = () => {
    if (!newPassword || newPassword !== confirmPassword) {
      toast({
        title: 'Password not updated',
        description: 'Make sure the new password fields match.',
      });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    toast({
      title: 'Password updated',
      description: 'Password change simulated (demo UI).',
    });
  };

  if (!user) return null;

  return (
    <DashboardLayout>
      <div className={cn('space-y-6', compactMode && 'space-y-4')}>
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-foreground">Settings</h1>
              {user.role !== 'student' && (
                <Badge variant="secondary" className="capitalize">
                  {roleLabel}
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground">
              Manage profile, preferences, notifications, and security for your account.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => toast({ title: 'Changes discarded', description: 'Demo UI.' })}>
              Discard
            </Button>
            <Button className="btn-gradient-primary" onClick={onSave}>
              Save changes
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start flex-wrap h-auto">
            <TabsTrigger value="profile" className="gap-2">
              <UserIcon className="w-4 h-4" />
              Profile
            </TabsTrigger>

            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="w-4 h-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-2">
              <Shield className="w-4 h-4" />
              Security
            </TabsTrigger>

          </TabsList>

          {/* Profile */}
          <TabsContent value="profile" className="mt-4">
            <div className="grid gap-6 lg:grid-cols-3">
              <Card className="card-elevated lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserIcon className="w-5 h-5 text-primary" />
                    Profile Information
                  </CardTitle>
                  <CardDescription>Basic details shown across the portal</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full name</Label>
                      <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Mobile number</Label>
                      <Input
                        id="phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 ..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dept">Department</Label>
                      <Input id="dept" value={department} onChange={(e) => setDepartment(e.target.value)} />
                    </div>
                  </div>

                  {user.role === 'student' && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="studentId">Student ID</Label>
                        <Input id="studentId" value={user.studentId ?? ''} disabled />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="balance">Yearly medical balance</Label>
                        <Input id="balance" value={user.yearlyBalance?.toString() ?? ''} disabled />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="card-glass">
                <CardHeader>
                  <CardTitle className="text-base">Account</CardTitle>
                  <CardDescription>Quick identity and status</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-xl border border-border bg-background p-4">
                    {(user.role !== 'student' && user.role !== 'counselor' && user.role !== 'receptionist') && (
                      <>
                        <p className="text-sm text-muted-foreground">Role</p>
                        <p className="font-semibold text-foreground capitalize">{roleLabel}</p>
                        <Separator className="my-3" />
                      </>
                    )}
                    <p className="text-sm text-muted-foreground">User ID</p>
                    <p className="font-medium">{user.user_id}</p>
                  </div>


                </CardContent>
              </Card>
            </div>
          </TabsContent>



          {/* Notifications */}
          <TabsContent value="notifications" className="mt-4">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5 text-primary" />
                    Notifications
                  </CardTitle>
                  <CardDescription>Choose how you want to be notified</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-foreground">Email updates</p>
                      <p className="text-sm text-muted-foreground">Slip approvals, bills, reminders</p>
                    </div>
                    <Switch checked={emailNotifs} onCheckedChange={setEmailNotifs} />
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-foreground">In-app notifications</p>
                      <p className="text-sm text-muted-foreground">Bell icon notifications</p>
                    </div>
                    <Switch checked={pushNotifs} onCheckedChange={setPushNotifs} />
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-foreground">Emergency alerts</p>
                      <p className="text-sm text-muted-foreground">High priority, time-sensitive</p>
                    </div>
                    <Switch checked={emergencyAlerts} onCheckedChange={setEmergencyAlerts} />
                  </div>
                </CardContent>
              </Card>

              <Card className="card-glass">
                <CardHeader>
                  <CardTitle className="text-base">Recommended</CardTitle>
                  <CardDescription>Based on your role</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-xl border border-border bg-background p-4">
                    <p className="font-medium text-foreground">Role tips</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {user.role === 'student' && 'Enable email updates so you never miss an approval or bill.'}
                      {user.role === 'counselor' && 'Keep emergency alerts on to prioritize urgent approvals.'}
                      {user.role === 'receptionist' && 'In-app alerts help you verify slips faster at the desk.'}
                      {user.role === 'doctor' && 'In-app alerts help you respond quickly to emergency cases.'}
                      {user.role === 'pharmacist' && 'Enable email updates for reconciliation and receipts.'}
                      {user.role === 'accountant' && 'Enable email updates for monthly summaries and exports.'}
                      {user.role === 'hod' && 'Enable emergency alerts and summaries for oversight.'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Security */}
          <TabsContent value="security" className="mt-4">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary" />
                    Security
                  </CardTitle>
                  <CardDescription>Protect access to your account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-foreground">Two-factor authentication</p>
                      <p className="text-sm text-muted-foreground">Extra security for sign-in</p>
                    </div>
                    <Switch checked={twoFactor} onCheckedChange={setTwoFactor} />
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-muted-foreground" />
                      <p className="font-medium text-foreground">Change password</p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="curPass">Current password</Label>
                        <Input
                          id="curPass"
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="••••••••"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newPass">New password</Label>
                        <Input
                          id="newPass"
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirmPass">Confirm password</Label>
                        <Input
                          id="confirmPass"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button variant="outline" onClick={onChangePassword}>
                        Update password
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="card-glass">
                <CardHeader>
                  <CardTitle className="text-base">Sessions</CardTitle>
                  <CardDescription>Manage where you’re signed in</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-xl border border-border bg-background p-4">
                    <p className="font-medium text-foreground">Current session</p>
                    <p className="text-sm text-muted-foreground mt-1">This device • Browser session</p>
                    <div className="mt-3 flex justify-end">
                      <Button
                        variant="outline"
                        className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        onClick={() => toast({ title: 'Signed out other sessions', description: 'Demo UI.' })}
                      >
                        Sign out other sessions
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>


        </Tabs>
      </div>
    </DashboardLayout>
  );
}

