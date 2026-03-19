'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { JournalEntry, JournalTag } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Trash2, Pencil, Save, X, BookOpen, Loader as Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

const TAGS: { value: JournalTag; label: string; color: string; bg: string }[] = [
  { value: 'idea',          label: 'Idea',          color: 'text-amber-700',   bg: 'bg-amber-100 border-amber-200 hover:bg-amber-200' },
  { value: 'bug',           label: 'Bug',           color: 'text-red-700',     bg: 'bg-red-100 border-red-200 hover:bg-red-200' },
  { value: 'todo',          label: 'To-do',         color: 'text-blue-700',    bg: 'bg-blue-100 border-blue-200 hover:bg-blue-200' },
  { value: 'decision',      label: 'Decision',      color: 'text-emerald-700', bg: 'bg-emerald-100 border-emerald-200 hover:bg-emerald-200' },
  { value: 'customer_intel',label: 'Customer Intel',color: 'text-violet-700',  bg: 'bg-violet-100 border-violet-200 hover:bg-violet-200' },
  { value: 'general',       label: 'General',       color: 'text-gray-700',    bg: 'bg-gray-100 border-gray-200 hover:bg-gray-200' },
];

function getTagInfo(tag: JournalTag) {
  return TAGS.find(t => t.value === tag) ?? TAGS[TAGS.length - 1];
}

interface Props {
  workspaceId: string;
  initialEntries: JournalEntry[];
}

export function JournalView({ workspaceId, initialEntries }: Props) {
  const supabase = createClient();
  const [entries, setEntries] = useState<JournalEntry[]>(initialEntries);
  const [text, setText] = useState('');
  const [selectedTag, setSelectedTag] = useState<JournalTag>('general');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState<JournalTag | 'all'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editTag, setEditTag] = useState<JournalTag>('general');
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const filtered = entries.filter(e => {
    const matchesTag = tagFilter === 'all' || e.tag === tagFilter;
    const q = search.toLowerCase();
    const matchesSearch = !q || e.text.toLowerCase().includes(q);
    return matchesTag && matchesSearch;
  });

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  }, [text, selectedTag]);

  async function handleAdd() {
    if (!text.trim()) { toast.error('Write something first'); return; }
    setSaving(true);
    const { data, error } = await supabase
      .from('journal_entries')
      .insert({ workspace_id: workspaceId, text: text.trim(), tag: selectedTag })
      .select()
      .single();
    if (error) { toast.error(error.message); setSaving(false); return; }
    setEntries(prev => [data, ...prev]);
    setText('');
    setSaving(false);
    toast.success('Entry added');
  }

  function startEdit(entry: JournalEntry) {
    setEditingId(entry.id);
    setEditText(entry.text);
    setEditTag(entry.tag);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditText('');
    setEditTag('general');
  }

  async function handleSaveEdit(id: string) {
    if (!editText.trim()) { toast.error('Entry cannot be empty'); return; }
    setSavingEdit(true);
    const { error } = await supabase
      .from('journal_entries')
      .update({ text: editText.trim(), tag: editTag, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) { toast.error(error.message); setSavingEdit(false); return; }
    setEntries(prev => prev.map(e => e.id === id ? { ...e, text: editText.trim(), tag: editTag } : e));
    cancelEdit();
    setSavingEdit(false);
    toast.success('Entry updated');
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    const { error } = await supabase.from('journal_entries').delete().eq('id', id);
    if (error) { toast.error(error.message); setDeletingId(null); return; }
    setEntries(prev => prev.filter(e => e.id !== id));
    setDeletingId(null);
    toast.success('Entry deleted');
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-8 max-w-3xl mx-auto">
        <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Journal</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'} — quick thoughts, bugs, decisions, customer intel.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-white shadow-sm mb-8">
          <div className="flex gap-2 flex-wrap px-4 pt-4 pb-3 border-b border-border/60">
            {TAGS.map(t => (
              <button
                key={t.value}
                onClick={() => setSelectedTag(t.value)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                  selectedTag === t.value
                    ? `${t.bg} ${t.color} ring-2 ring-offset-1 ring-current/30`
                    : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="p-4 space-y-3">
            <Textarea
              ref={textareaRef}
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Quick thought, bug, idea, customer feedback... (Ctrl+Enter to save)"
              rows={4}
              className="resize-none border-0 focus-visible:ring-0 p-0 text-sm placeholder:text-muted-foreground/60 bg-transparent"
            />
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-muted-foreground/60">
                {text.length > 0 ? `${text.length} chars` : 'Ctrl+Enter to save'}
              </span>
              <Button onClick={handleAdd} disabled={saving || !text.trim()} size="sm" className="gap-2">
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                Add Entry
              </Button>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search entries..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => setTagFilter('all')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                tagFilter === 'all'
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80'
              )}
            >
              All ({entries.length})
            </button>
            {TAGS.filter(t => entries.some(e => e.tag === t.value)).map(t => (
              <button
                key={t.value}
                onClick={() => setTagFilter(t.value)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                  tagFilter === t.value
                    ? `${t.bg} ${t.color}`
                    : 'bg-muted border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/80'
                )}
              >
                {t.label} ({entries.filter(e => e.tag === t.value).length})
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-xl">
            <BookOpen className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            {entries.length === 0 ? (
              <>
                <p className="text-sm font-medium text-muted-foreground">No entries yet</p>
                <p className="text-xs text-muted-foreground/70 mt-1">Start writing above to capture your first thought.</p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-muted-foreground">No entries match your filters</p>
                <p className="text-xs text-muted-foreground/70 mt-1">Try adjusting your search or tag filter.</p>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(entry => {
              const tagInfo = getTagInfo(entry.tag);
              const isEditing = editingId === entry.id;
              return (
                <div
                  key={entry.id}
                  className="group rounded-xl border border-border bg-white shadow-sm p-4 hover:shadow-md transition-all duration-150"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="flex gap-2 flex-wrap">
                        {TAGS.map(t => (
                          <button
                            key={t.value}
                            onClick={() => setEditTag(t.value)}
                            className={cn(
                              'px-2.5 py-1 rounded-lg text-xs font-medium border transition-all',
                              editTag === t.value
                                ? `${t.bg} ${t.color} ring-2 ring-offset-1 ring-current/30`
                                : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'
                            )}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                      <Textarea
                        value={editText}
                        onChange={e => setEditText(e.target.value)}
                        rows={4}
                        className="resize-none text-sm"
                        autoFocus
                      />
                      <div className="flex gap-2 justify-end">
                        <Button variant="outline" size="sm" onClick={cancelEdit} className="gap-1.5">
                          <X className="h-3.5 w-3.5" /> Cancel
                        </Button>
                        <Button size="sm" onClick={() => handleSaveEdit(entry.id)} disabled={savingEdit} className="gap-1.5">
                          {savingEdit ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-medium border', tagInfo.bg, tagInfo.color)}>
                            {tagInfo.label}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(entry.created_at), { addSuffix: true })}
                          </span>
                          {entry.updated_at !== entry.created_at && (
                            <span className="text-xs text-muted-foreground/60">edited</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                          <button
                            onClick={() => startEdit(entry)}
                            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                            title="Edit entry"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(entry.id)}
                            disabled={deletingId === entry.id}
                            className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                            title="Delete entry"
                          >
                            {deletingId === entry.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{entry.text}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
