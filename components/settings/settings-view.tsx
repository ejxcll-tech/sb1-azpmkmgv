'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Workspace } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Loader as Loader2, Save, User, Globe, TriangleAlert as AlertTriangle, Mail, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { PasswordStrengthMeter } from '@/components/auth/password-strength';
import { isPasswordValid } from '@/lib/auth/password';

interface Props { workspace: Workspace; userEmail: string; }

function slugify(t: string) { return t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').substring(0, 50); }

export function SettingsView({ workspace, userEmail }: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState(workspace.name);
  const [slug, setSlug] = useState(workspace.slug);
  const [description, setDescription] = useState(workspace.description ?? '');
  const [savingWs, setSavingWs] = useState(false);

  const [newEmail, setNewEmail] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  async function handleSaveWorkspace(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !slug) { toast.error('Name and slug are required'); return; }
    setSavingWs(true);
    const { error } = await supabase.from('workspaces').update({ name, slug, description, updated_at: new Date().toISOString() }).eq('id', workspace.id);
    if (error) { toast.error(error.code === '23505' ? 'That slug is already taken' : error.message); setSavingWs(false); return; }
    toast.success('Workspace updated');
    router.refresh();
    setSavingWs(false);
  }

  async function handleChangeEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!newEmail || newEmail === userEmail) { toast.error('Please enter a new email address'); return; }
    setSavingEmail(true);
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) { toast.error(error.message); setSavingEmail(false); return; }
    toast.success('Confirmation sent to both your old and new email. Click both links to confirm the change.');
    setNewEmail('');
    setSavingEmail(false);
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!isPasswordValid(newPassword)) {
      toast.error('Password must be at least 8 characters with an uppercase letter, lowercase letter, and number');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSavingPw(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: userEmail, password: currentPassword });
    if (signInError) { toast.error('Current password is incorrect'); setSavingPw(false); return; }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) { toast.error(error.message); setSavingPw(false); return; }
    toast.success('Password updated successfully');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSavingPw(false);
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your workspace and account</p>
      </div>
      <div className="space-y-6">

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <Globe className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-base">Workspace</CardTitle>
                <CardDescription>Your project name and public URL</CardDescription>
              </div>
            </div>
          </CardHeader>
          <form onSubmit={handleSaveWorkspace}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Project Name</Label>
                <Input value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Public URL Slug</Label>
                <div className="flex items-center rounded-md border overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                  <span className="px-3 py-2 text-sm text-muted-foreground bg-muted border-r whitespace-nowrap">/p/</span>
                  <Input className="border-0 focus-visible:ring-0 rounded-none" value={slug} onChange={e => setSlug(slugify(e.target.value))} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description <span className="text-muted-foreground">(optional)</span></Label>
                <Textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} />
              </div>
              {slug !== workspace.slug && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-800">Changing the slug will break existing links to your landing page.</p>
                </div>
              )}
              <Button type="submit" disabled={savingWs} className="gap-2">
                {savingWs ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Changes
              </Button>
            </CardContent>
          </form>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center">
                <User className="h-4 w-4 text-slate-600" />
              </div>
              <div>
                <CardTitle className="text-base">Account</CardTitle>
                <CardDescription>Manage your login credentials</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Email Address</p>
              </div>
              <div className="space-y-2">
                <Label>Current Email</Label>
                <Input value={userEmail} disabled className="bg-muted" />
              </div>
              <form onSubmit={handleChangeEmail} className="space-y-3">
                <div className="space-y-2">
                  <Label>New Email Address</Label>
                  <Input
                    type="email"
                    placeholder="new@example.com"
                    value={newEmail}
                    onChange={e => setNewEmail(e.target.value)}
                    required
                  />
                  <p className="text-xs text-muted-foreground">A confirmation link will be sent to both your old and new address.</p>
                </div>
                <Button type="submit" variant="outline" disabled={savingEmail} className="gap-2">
                  {savingEmail ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                  Update Email
                </Button>
              </form>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Change Password</p>
              </div>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-2">
                  <Label>Current Password</Label>
                  <Input
                    type="password"
                    placeholder="Enter your current password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>New Password</Label>
                  <Input
                    type="password"
                    placeholder="Create a strong password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    required
                  />
                  <PasswordStrengthMeter password={newPassword} />
                </div>
                <div className="space-y-2">
                  <Label>Confirm New Password</Label>
                  <Input
                    type="password"
                    placeholder="Repeat your new password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    className={confirmPassword && confirmPassword !== newPassword ? 'border-red-400 focus-visible:ring-red-300' : ''}
                  />
                  {confirmPassword && confirmPassword !== newPassword && (
                    <p className="text-xs text-red-500">Passwords do not match</p>
                  )}
                </div>
                <Button type="submit" variant="outline" disabled={savingPw} className="gap-2">
                  {savingPw ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                  Update Password
                </Button>
              </form>
            </div>

          </CardContent>
        </Card>

      </div>
    </div>
  );
}
