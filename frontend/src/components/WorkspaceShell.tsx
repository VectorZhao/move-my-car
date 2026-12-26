import type { ReactNode } from 'react';
import { Brand, Icon } from './Interface';
import './workspace.css';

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
    <div className="workspace-shell">
      <header className="workspace-bar">
        <Brand />
        <nav aria-label={`${role}工作台`}>
          {items.map(item => (
            <button key={item.id} type="button" aria-current={selected === item.id ? 'page' : undefined}
              onClick={() => onSelect(item.id)}>
              <Icon name={item.icon} size={19}/>{item.label}
            </button>
          ))}
        </nav>
        <div className="workspace-profile">
          <span aria-hidden="true">{Array.from(name || role)[0]}</span>
          <div><strong title={name}>{name || role}</strong><small>{role}</small></div>
          <button type="button" className="btn btn-ghost icon-btn" onClick={onLogout} aria-label="退出登录" title="退出登录"><Icon name="logout" size={19}/></button>
        </div>
      </header>
      <main className="workspace" id="workspace-content">{children}</main>
    </div>
  );
}
