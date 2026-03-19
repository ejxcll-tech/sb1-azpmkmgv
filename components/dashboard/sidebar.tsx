'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { LayoutDashboard, Globe, Users, Mail, CreditCard, Settings, Rocket, LogOut, ExternalLink, ChevronRight, FolderOpen, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/assets', label: 'Asset Hub', icon: FolderOpen },
  { href: '/dashboard/journal', label: 'Journal', icon: BookOpen },
  { href: '/dashboard/contacts', label: 'Contacts', icon: Users },
  { href: '/dashboard/email-sequence', label: 'Email Sequence', icon: Mail },
  { href: '/dashboard/offers', label: 'Offers & Billing', icon: CreditCard },
  { href: '/dashboard/landing-page', label: 'Landing Page', icon: Globe },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps { workspaceName: string; workspaceSlug: string; }

export function Sidebar({ workspaceName, workspaceSlug }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    toast.success('Signed out');
    router.push('/login');
    router.refresh();
  }

  return (
    <aside className="flex flex-col h-full w-64 bg-white border-r border-border flex-shrink-0">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-border">
        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <Rocket className="h-4 w-4 text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Launch Pad</p>
          <p className="text-sm font-semibold text-foreground truncate">{workspaceName}</p>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto scrollbar-thin">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
              isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            )}>
              <Icon className={cn('h-4 w-4 flex-shrink-0', isActive ? 'text-primary' : '')} />
              {label}
              {isActive && <ChevronRight className="ml-auto h-3 w-3 opacity-50" />}
            </Link>
          );
        })}
      </nav>
      <div className="px-3 py-4 border-t border-border space-y-1">
        {workspaceSlug && (
          <Link href={`/p/${workspaceSlug}`} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
            <ExternalLink className="h-4 w-4 flex-shrink-0" />
            View Live Page
          </Link>
        )}
        <button onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
          <LogOut className="h-4 w-4 flex-shrink-0" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
