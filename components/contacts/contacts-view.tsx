'use client';
import { useState } from 'react';
import { Contact } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, UserCheck, ShoppingBag, Search, Download, Loader as Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';

interface Props { contacts: Contact[]; workspaceId: string; }

export function ContactsView({ contacts, workspaceId }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [filter, setFilter] = useState<'all' | 'waitlist' | 'subscriber' | 'customer'>('all');
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = contacts.filter(c => {
    const matchesFilter = filter === 'all' || c.status === filter;
    const matchesSearch = !search || c.email.toLowerCase().includes(search.toLowerCase()) || (c.name && c.name.toLowerCase().includes(search.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const counts = {
    all: contacts.length,
    waitlist: contacts.filter(c => c.status === 'waitlist').length,
    customer: contacts.filter(c => c.status === 'customer').length,
  };

  async function handleDelete(id: string) {
    setDeletingId(id);
    const { error } = await supabase.from('contacts').delete().eq('id', id);
    if (error) { toast.error(error.message); setDeletingId(null); return; }
    toast.success('Contact deleted');
    router.refresh();
    setDeletingId(null);
  }

  async function handleStatusChange(id: string, status: string) {
    const { error } = await supabase.from('contacts').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success('Status updated');
    router.refresh();
  }

  function exportCsv() {
    const rows = [['Email', 'Name', 'Status', 'Source', 'Joined'], ...filtered.map(c => [c.email, c.name, c.status, c.source, format(new Date(c.created_at), 'yyyy-MM-dd')])];
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'contacts.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Contacts</h1>
          <p className="text-muted-foreground text-sm mt-1">{contacts.length} total · {counts.waitlist} waitlist · {counts.customer} customers</p>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv} className="gap-2"><Download className="h-4 w-4" /> Export CSV</Button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { key: 'all', label: 'All Contacts', count: counts.all, Icon: Users },
          { key: 'waitlist', label: 'Waitlist', count: counts.waitlist, Icon: UserCheck },
          { key: 'customer', label: 'Customers', count: counts.customer, Icon: ShoppingBag },
        ].map(({ key, label, count, Icon }) => (
          <Card key={key} className={`cursor-pointer border transition-all ${filter === key ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`} onClick={() => setFilter(key as any)}>
            <CardContent className="p-4 flex items-center gap-3">
              <Icon className="h-5 w-5 text-muted-foreground" />
              <div><p className="text-2xl font-bold tabular-nums">{count}</p><p className="text-xs text-muted-foreground">{label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by email or name..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <Users className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">No contacts found</p>
              <p className="text-sm text-muted-foreground mt-1">Signups from your landing page will appear here</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead>Email</TableHead><TableHead>Name</TableHead><TableHead>Status</TableHead><TableHead>Source</TableHead><TableHead>Joined</TableHead><TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(contact => (
                  <TableRow key={contact.id} className="hover:bg-muted/20">
                    <TableCell className="font-medium">{contact.email}</TableCell>
                    <TableCell className="text-muted-foreground">{contact.name || '—'}</TableCell>
                    <TableCell>
                      <Select value={contact.status} onValueChange={v => handleStatusChange(contact.id, v)}>
                        <SelectTrigger className="w-32 h-7 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="waitlist">Waitlist</SelectItem>
                          <SelectItem value="subscriber">Subscriber</SelectItem>
                          <SelectItem value="customer">Customer</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{contact.source}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{format(new Date(contact.created_at), 'MMM d, yyyy')}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(contact.id)} disabled={deletingId === contact.id}>
                        {deletingId === contact.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
