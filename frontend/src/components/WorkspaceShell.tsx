import type { ReactNode } from 'react';
import { Brand, Icon } from './Interface';

type NavItem<T extends string> = { id: T; label: string; icon: 'car' | 'users' | 'lock' | 'grid' };
export function WorkspaceShell<T extends string>({ items, selected, onSelect, name, role, onLogout, children }: {
  items: NavItem<T>[];
  selected: T;
  onSelect: (id: T) => void;
  name?: string;
  role: string;
  onLogout: () => void;
  children: ReactNode;
}) {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="sidebar-brand"><Brand /></div>
        <span className="sidebar-caption">工作台</span>
        <nav className="sidebar-nav" aria-label={role}>
          {items.map(item => <button key={item.id} type="button" className={`nav-item ${selected === item.id ? 'active' : ''}`} aria-current={selected === item.id ? 'page' : undefined} onClick={() => onSelect(item.id)}><Icon name={item.icon} size={20}/><span>{item.label}</span></button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile"><span className="avatar" aria-hidden="true">{(name || role).slice(0,1)}</span><div><strong>{name || role}</strong><small>{role}</small></div><button type="button" className="btn btn-ghost icon-btn logout-icon" onClick={onLogout} aria-label="退出登录" title="退出登录"><Icon name="logout" size={19}/></button></div>
        </div>
      </aside>
      <main className="workspace-content" id="workspace-content">
        <div className="workspace-topbar"><span className="breadcrumb">工作台 <Icon name="chevron" size={14}/> <strong>{items.find(x => x.id === selected)?.label}</strong></span><span className="workspace-role">{role}</span></div>
        <div className="workspace">{children}</div>
      </main>
    </div>
  );
}
