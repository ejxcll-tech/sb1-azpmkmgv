'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { EmailSequence, SequenceEmail } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Mail, Plus, Trash2, Loader as Loader2, Save, Users, Clock, CreditCard as Edit2, CircleCheck as CheckCircle2, Send, Play, CircleAlert as AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface Props {
  workspaceId: string;
  sequence: EmailSequence | null;
  emails: SequenceEmail[];
  totalContacts: number;
  sentCounts: Record<string, number>;
}

const emptyEmail = { subject: '', body: '', delay_days: 0 };

export function EmailSequenceEditor({ workspaceId, sequence, emails: initialEmails, totalContacts, sentCounts }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [isActive, setIsActive] = useState(sequence?.is_active ?? false);
  const [emails, setEmails] = useState<SequenceEmail[]>(initialEmails);
  const [editingEmail, setEditingEmail] = useState<SequenceEmail | null>(null);
  const [isNewDialog, setIsNewDialog] = useState(false);
  const [newEmail, setNewEmail] = useState({ ...emptyEmail });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [testEmailId, setTestEmailId] = useState<string | null>(null);
  const [testAddress, setTestAddress] = useState('');
  const [sendingTest, setSendingTest] = useState(false);
  const [triggeringRun, setTriggeringRun] = useState(false);

  async function ensureSequence() {
    if (sequence?.id) return sequence.id;
    const { data, error } = await supabase.from('email_sequences').insert({ workspace_id: workspaceId }).select().single();
    if (error) throw error;
    return data.id;
  }

  async function toggleActive(val: boolean) {
    setIsActive(val);
    if (sequence?.id) await supabase.from('email_sequences').update({ is_active: val }).eq('id', sequence.id);
    toast.success(val ? 'Sequence activated' : 'Sequence paused');
  }

  async function handleAddEmail() {
    if (!newEmail.subject || !newEmail.body) { toast.error('Subject and body are required'); return; }
    if (emails.length >= 5) { toast.error('Maximum 5 emails per sequence'); return; }
    setSaving(true);
    try {
      const seqId = await ensureSequence();
      const { data, error } = await supabase.from('sequence_emails').insert({
        sequence_id: seqId, workspace_id: workspaceId,
        subject: newEmail.subject, body: newEmail.body,
        delay_days: newEmail.delay_days, position: emails.length, is_active: true,
      }).select().single();
      if (error) throw error;
      setEmails([...emails, data]);
      setIsNewDialog(false);
      setNewEmail({ ...emptyEmail });
      toast.success('Email added');
      router.refresh();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateEmail() {
    if (!editingEmail) return;
    setSaving(true);
    const { error } = await supabase.from('sequence_emails').update({
      subject: editingEmail.subject, body: editingEmail.body,
      delay_days: editingEmail.delay_days, is_active: editingEmail.is_active,
      updated_at: new Date().toISOString(),
    }).eq('id', editingEmail.id);
    if (error) { toast.error(error.message); setSaving(false); return; }
    setEmails(emails.map(e => e.id === editingEmail.id ? editingEmail : e));
    setEditingEmail(null);
    toast.success('Email updated');
    setSaving(false);
    router.refresh();
  }

  async function handleDeleteEmail(id: string) {
    setDeleting(id);
    const { error } = await supabase.from('sequence_emails').delete().eq('id', id);
    if (error) { toast.error(error.message); setDeleting(null); return; }
    setEmails(emails.filter(e => e.id !== id));
    toast.success('Email removed');
    setDeleting(null);
    router.refresh();
  }

  async function handleSendTest() {
    if (!testAddress || !testEmailId) { toast.error('Enter a test email address'); return; }
    setSendingTest(true);
    const res = await fetch('/api/email/send-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email_id: testEmailId, to: testAddress }),
    });
    const data = await res.json();
    setSendingTest(false);
    if (!res.ok) { toast.error(data.error ?? 'Send failed'); return; }
    toast.success(`Test email sent to ${testAddress}`);
    setTestEmailId(null);
    setTestAddress('');
  }

  async function handleTriggerRun() {
    setTriggeringRun(true);
    const res = await fetch('/api/email/process-sequences', { method: 'POST' });
    const data = await res.json();
    setTriggeringRun(false);
    if (!res.ok) { toast.error(data.error ?? 'Run failed'); return; }
    toast.success(`Processed: ${data.processed} pending, ${data.sent} sent, ${data.failed} failed`);
    router.refresh();
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Email Sequence</h1>
          <p className="text-muted-foreground text-sm mt-1">Automated launch sequence · {emails.length}/5 emails</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleTriggerRun} disabled={triggeringRun} className="gap-2">
            {triggeringRun ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            Run Now
          </Button>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted text-sm">
            <span className="text-muted-foreground">Active</span>
            <Switch checked={isActive} onCheckedChange={toggleActive} />
          </div>
          {emails.length < 5 && (
            <Button onClick={() => setIsNewDialog(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Add Email
            </Button>
          )}
        </div>
      </div>

      {!isActive && emails.length > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-amber-50 border border-amber-200 mb-6">
          <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-800">Sequence is paused. Toggle <strong>Active</strong> above to start sending to new contacts.</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card><CardContent className="p-4 flex items-center gap-3"><Users className="h-5 w-5 text-muted-foreground" /><div><p className="text-xl font-bold tabular-nums">{totalContacts}</p><p className="text-xs text-muted-foreground">Contacts in audience</p></div></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><Mail className="h-5 w-5 text-muted-foreground" /><div><p className="text-xl font-bold tabular-nums">{emails.filter(e => e.is_active).length}</p><p className="text-xs text-muted-foreground">Active emails</p></div></CardContent></Card>
      </div>

      {emails.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center">
            <Mail className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-medium text-muted-foreground">No emails yet</p>
            <p className="text-sm text-muted-foreground mt-1 mb-4">Add up to 5 emails to your launch sequence</p>
            <Button onClick={() => setIsNewDialog(true)} className="gap-2"><Plus className="h-4 w-4" /> Add First Email</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {emails.map((email, idx) => (
            <Card key={email.id} className={`border transition-all ${!email.is_active ? 'opacity-60' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary">{idx + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm">{email.subject}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{email.body}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                        <Badge variant={email.is_active ? 'default' : 'secondary'} className="text-xs">
                          {email.is_active ? <CheckCircle2 className="h-3 w-3 mr-1" /> : null}
                          {email.is_active ? 'Active' : 'Paused'}
                        </Badge>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                          <Clock className="h-3 w-3" /> Day {email.delay_days}
                        </div>
                        {sentCounts[email.id] !== undefined && (
                          <div className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                            <Send className="h-3 w-3" /> {sentCounts[email.id]} sent
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground" title="Send test" onClick={() => setTestEmailId(email.id)}>
                      <Send className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setEditingEmail({ ...email })}>
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive hover:text-destructive" onClick={() => handleDeleteEmail(email.id)} disabled={deleting === email.id}>
                      {deleting === email.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Email Dialog */}
      <Dialog open={isNewDialog} onOpenChange={setIsNewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Add email to sequence</DialogTitle><DialogDescription>This email is sent automatically based on the delay from signup.</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Subject line</Label><Input value={newEmail.subject} onChange={e => setNewEmail({ ...newEmail, subject: e.target.value })} placeholder="Welcome to [Product]!" /></div>
            <div className="space-y-2">
              <Label>Delay (days after signup)</Label>
              <Input type="number" min={0} value={newEmail.delay_days} onChange={e => setNewEmail({ ...newEmail, delay_days: parseInt(e.target.value) || 0 })} className="w-32" />
              <p className="text-xs text-muted-foreground">0 = immediately, 1 = one day after signup, etc.</p>
            </div>
            <div className="space-y-2">
              <Label>Email body</Label>
              <Textarea value={newEmail.body} onChange={e => setNewEmail({ ...newEmail, body: e.target.value })} placeholder={`Hey {name},\n\nThanks for joining the waitlist!...`} rows={8} className="font-mono text-sm" />
              <p className="text-xs text-muted-foreground">Use {'{name}'} and {'{email}'} as placeholders</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsNewDialog(false)}>Cancel</Button>
            <Button onClick={handleAddEmail} disabled={saving} className="gap-2">{saving && <Loader2 className="h-4 w-4 animate-spin" />}Add Email</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingEmail} onOpenChange={o => !o && setEditingEmail(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Edit email</DialogTitle></DialogHeader>
          {editingEmail && (
            <div className="space-y-4 py-2">
              <div className="space-y-2"><Label>Subject line</Label><Input value={editingEmail.subject} onChange={e => setEditingEmail({ ...editingEmail, subject: e.target.value })} /></div>
              <div className="flex items-center gap-4">
                <div className="space-y-2"><Label>Delay (days after signup)</Label><Input type="number" min={0} value={editingEmail.delay_days} onChange={e => setEditingEmail({ ...editingEmail, delay_days: parseInt(e.target.value) || 0 })} className="w-32" /></div>
                <div className="flex items-center gap-2 pt-6"><Label>Active</Label><Switch checked={editingEmail.is_active} onCheckedChange={v => setEditingEmail({ ...editingEmail, is_active: v })} /></div>
              </div>
              <div className="space-y-2"><Label>Email body</Label><Textarea value={editingEmail.body} onChange={e => setEditingEmail({ ...editingEmail, body: e.target.value })} rows={8} className="font-mono text-sm" /></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingEmail(null)}>Cancel</Button>
            <Button onClick={handleUpdateEmail} disabled={saving} className="gap-2">{saving && <Loader2 className="h-4 w-4 animate-spin" />}<Save className="h-4 w-4" /> Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Test Send Dialog */}
      <Dialog open={!!testEmailId} onOpenChange={o => !o && setTestEmailId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Send test email</DialogTitle><DialogDescription>Send this email to yourself to preview how it looks.</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Send test to</Label><Input type="email" value={testAddress} onChange={e => setTestAddress(e.target.value)} placeholder="you@example.com" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTestEmailId(null)}>Cancel</Button>
            <Button onClick={handleSendTest} disabled={sendingTest} className="gap-2">{sendingTest ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Send Test</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
