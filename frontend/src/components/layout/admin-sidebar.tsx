import Link from "next/link";
import { LayoutDashboard, Tag, CalendarDays, Anchor, SlidersHorizontal, LayoutGrid, ExternalLink, LogOut } from 'lucide-react';
import { SidebarResizer } from './sidebar-resizer';
import { BrandLogo } from '@/components/ui/brand-logo';
import { logout } from '@/features/auth/actions';
import { WhiteboardButton } from '@/features/whiteboard/components/whiteboard-button';
import { HibernateButton } from '@/features/auth/components/hibernate-button';
const items = [['Dashboard', '/admin/dashboard', LayoutDashboard], ['Giá cước', '/admin/rates', Tag], ['Lịch tàu', '/admin/schedules', CalendarDays], ['Hãng tàu & cảng', '/admin/master-data', Anchor], ['Tài khoản & cài đặt', '/admin/settings', SlidersHorizontal]] as const;
export function AdminSidebar({ customerUrl, active = '/admin/dashboard' }: { customerUrl?: string; active?: string }) {
  return <aside className="admin-sidebar"><div className="sidebar-brand"><BrandLogo /><BrandLogo className="brand-mark" variant="markWhite" /></div><nav aria-label="Điều hướng quản trị">{items.map(([label, href, Icon]) => <Link className={`nav ${href === active ? 'on' : ''}`} aria-current={href === active ? 'page' : undefined} href={href} key={href} data-tooltip={label} data-tooltip-mini data-tooltip-side="right"><Icon size={18} strokeWidth={1.9} />{label}</Link>)}</nav><div className="sidebar-tools"><WhiteboardButton /><Link className={`nav ${active === '/admin/workspace' ? 'on' : ''}`} aria-current={active === '/admin/workspace' ? 'page' : undefined} href="/admin/workspace" data-tooltip="Không gian của tôi" data-tooltip-mini data-tooltip-side="right"><LayoutGrid size={18} strokeWidth={1.9} />Không gian của tôi</Link></div><div className="sidebar-bottom"><Link href={customerUrl || '/rates'} className="nav" data-tooltip="Xem trang khách" data-tooltip-mini data-tooltip-side="right"><ExternalLink size={18} />Xem trang khách</Link><HibernateButton /><form action={logout}><button className="nav" data-tooltip="Đăng xuất" data-tooltip-mini data-tooltip-side="right"><LogOut size={18} />Đăng xuất</button></form></div><SidebarResizer /></aside>;
}
