import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { FormDialog } from '../components/FormDialog';
import { Feedback, Icon, Plate } from '../components/Interface';
import { useAuth } from '../context/AuthContext';
import {
  fetchAdminVehicles,
  regenerateShareCode,
  deleteVehicle,
  fetchNotifyTypes
} from '../api/vehicles';
import { createAdminUser, deleteAdminUser, fetchAdminUsers } from '../api/admin';
import { VehicleRecord, NotifyTypeOption, AdminUser } from '../types';

const tabs = [{id:'vehicles',label:'车辆管理',icon:'car'},{id:'accounts',label:'账号管理',icon:'users'}] as const;
type Tab = (typeof tabs)[number]['id'];
const AdminDashboard = () => {
  const { logout, user, token } = useAuth();
  const [vehicles, setVehicles] = useState<Array<VehicleRecord & { owner: { id: string; name: string; email?: string } }>>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [types, setTypes] = useState<NotifyTypeOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userForm, setUserForm] = useState({ username: '', name: '', password: '', role: 'USER' as 'USER' | 'ADMIN' });
  const [userMessage, setUserMessage] = useState<string | null>(null);
  const [userError, setUserError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('vehicles');
  const [accountSearch, setAccountSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState<{id:string; kind:'vehicle'|'regenerate'|'account'} | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    const load = async () => {
      try {
        const [typeOptions, vehicleList, userList] = await Promise.all([fetchNotifyTypes(), fetchAdminVehicles(), fetchAdminUsers()]);
        setTypes(typeOptions);
        setVehicles(vehicleList);
        setUsers(userList);
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载失败');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const stats = useMemo(() => {
    const total = vehicles.length;
    const notifyEnabled = vehicles.filter((item) => item.notifyEnabled).length;
    const callEnabled = vehicles.filter((item) => item.callEnabled).length;
    return { total, notifyEnabled, callEnabled };
  }, [vehicles]);

  const providerName = (id: string) => types.find((t) => t.id === id)?.name ?? id;

  const runAction = async (action: () => Promise<void>, setFailure = setError) => {
    if (busy) return;
    setBusy(true);
    setFailure(null);
    try {
      await action();
    } catch (err) {
      setFailure(err instanceof Error ? err.message : '操作失败，请重试。');
    } finally {
      setBusy(false);
    }
  };

  const handleRegenerate = (id: string) => {
    void runAction(async () => {
      const updated = await regenerateShareCode(id);
      setVehicles((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
      setActionMessage('链接已重置，请通知车主重新打印二维码。');
    });
  };

  const handleDeleteVehicle = (id: string) => {
    void runAction(async () => {
      await deleteVehicle(id);
      setVehicles((prev) => prev.filter((item) => item.id !== id));
      setActionMessage('车辆已删除。');
    });
  };

  const handleCreateUser = (event: FormEvent) => {
    event.preventDefault();
    setUserMessage(null);
    void runAction(async () => {
      const created = await createAdminUser(userForm);
      setUsers((prev) => [created, ...prev]);
      setUserForm({ username: '', name: '', password: '', role: 'USER' });
      setUserMessage('账号已创建。请将初始密码私下交给车主。');
      setCreateOpen(false);
    }, setUserError);
  };

  const handleDeleteUser = (id: string) => {
    setUserMessage(null);
    void runAction(async () => {
      await deleteAdminUser(id);
      setUsers((prev) => prev.filter((item) => item.id !== id));
      setUserMessage('账号已删除。');
    }, setUserError);
  };

  const q = search.trim().toLowerCase();
  const visibleVehicles = vehicles.filter((vehicle) => !q || [vehicle.carPlate, vehicle.label, vehicle.owner?.name].some((value) => value?.toLowerCase().includes(q)));

  const filteredUsers = users.filter(item => !accountSearch.trim() || [item.username,item.name].some(value => value?.toLowerCase().includes(accountSearch.trim().toLowerCase())));
  const closeCreate = () => { if (!busy) { setCreateOpen(false); setUserForm({username:'',name:'',password:'',role:'USER'}); setUserError(null); } };

  return (
    <WorkspaceShell items={[...tabs]} selected={tab} onSelect={setTab} name={user?.name || user?.username} role="管理员" onLogout={logout}>
      <section className="page-heading"><div><h1>{tab === 'vehicles' ? '车辆管理' : '账号管理'}</h1><p>{tab === 'vehicles' ? '查看登记车辆、联系渠道与分享链接。' : '管理车主账号和后台访问权限。'}</p></div>{tab === 'accounts' && <button type="button" className="btn btn-primary" onClick={() => { setUserError(null); setCreateOpen(true); }}><Icon name="plus" size={18}/> 添加账号</button>}</section>
      {tab === 'vehicles' ? <>
      <section className="stats-grid" aria-label="运营概览">
        {([{label:'登记车辆', value:stats.total, icon:'car'}, {label:'消息通知开启', value:stats.notifyEnabled, icon:'bell'}, {label:'电话通知开启', value:stats.callEnabled, icon:'phone'}, {label:'账号总数', value:users.length, icon:'users'}] as const).map(({label,value,icon}) => (
          <div className="stat-card" key={label}><span className="state-icon"><Icon name={icon} size={19} /></span><span>{label}</span><strong>{loading ? '…' : value}</strong></div>
        ))}
      </section>
      <section className="panel" aria-labelledby="vehicle-list-title">
        <div className="section-head section-head-wrap"><div><h2 id="vehicle-list-title">车辆列表</h2><p>{loading ? '正在加载' : `显示 ${visibleVehicles.length} / ${vehicles.length} 辆`}</p></div><label className="search"><span className="sr-only">搜索车辆</span><Icon name="search" size={18}/><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜索车牌、备注或车主" /></label></div>
        {error && <Feedback tone="error">{error}</Feedback>}
        {actionMessage && !error && <Feedback tone="success">{actionMessage}</Feedback>}
        {loading ? <p className="empty-state" role="status">正在加载车辆…</p> : visibleVehicles.length === 0 ? <p className="empty-state">{q ? '没有符合条件的车辆。' : '暂无登记车辆。'}</p> :
          <div className="table-scroll"><table className="data-table">
            <thead><tr><th scope="col">车牌</th><th scope="col">车主 / 电话</th><th scope="col">通知方式</th><th scope="col">联系状态</th><th scope="col">链接管理</th></tr></thead>
            <tbody>{visibleVehicles.map((vehicle) => (
              <tr key={vehicle.id}>
                <td data-label="车牌"><Plate>{vehicle.carPlate}</Plate>{vehicle.label && <small>{vehicle.label}</small>}</td>
                <td data-label="车主 / 电话">{vehicle.owner?.name ?? '未知'}<small>{vehicle.phone}</small></td>
                <td data-label="通知方式">{providerName(vehicle.notifyType)}</td>
                <td data-label="联系状态"><div className="actions"><span className={`tag ${vehicle.notifyEnabled ? 'tag-on' : ''}`}>消息{vehicle.notifyEnabled ? '开' : '关'}</span><span className={`tag ${vehicle.callEnabled ? 'tag-on' : ''}`}>电话{vehicle.callEnabled ? '开' : '关'}</span></div></td>
                <td data-label="链接管理"><div className="actions">
                  <button className="btn btn-secondary btn-small" type="button" disabled={busy} onClick={() => void runAction(async () => { await navigator.clipboard.writeText(vehicle.shareUrl); setActionMessage('挪车链接已复制。'); })}>复制链接</button>
                  <button className="btn btn-ghost btn-small" type="button" disabled={busy} onClick={() => setConfirmation({id:vehicle.id,kind:'regenerate'})}>重置</button>
                  <button className="btn btn-ghost btn-danger btn-small" type="button" disabled={busy} onClick={() => setConfirmation({id:vehicle.id,kind:'vehicle'})}>删除</button>
                </div></td>
              </tr>
            ))}</tbody>
          </table></div>}
      </section>
      </> : <section className="panel" id="account-list" aria-labelledby="account-list-title">
        <div className="section-head section-head-wrap"><div><h2 id="account-list-title">账号列表</h2><p>{loading ? '正在加载' : `显示 ${filteredUsers.length} / ${users.length} 个`}</p></div><label className="search"><span className="sr-only">搜索账号</span><Icon name="search" size={18}/><input type="search" value={accountSearch} onChange={e => setAccountSearch(e.target.value)} placeholder="搜索账号或姓名"/></label></div>
        {userError && !createOpen && <Feedback tone="error">{userError}</Feedback>}
        {error && <Feedback tone="error">{error}</Feedback>}
        {userMessage && !userError && <Feedback tone="success">{userMessage}</Feedback>}
        {loading ? <p className="empty-state" role="status">正在加载账号…</p> : filteredUsers.length === 0 ? <p className="empty-state">{accountSearch.trim() ? '没有匹配的账号。' : '暂无账号。'}</p> : (
          <div className="table-scroll"><table className="data-table">
            <thead><tr><th scope="col">账号</th><th scope="col">姓名</th><th scope="col">角色</th><th scope="col">创建时间</th><th scope="col">操作</th></tr></thead>
            <tbody>{filteredUsers.map((item) => <tr key={item.id}>
              <td data-label="账号"><strong>{item.username}</strong></td><td data-label="姓名">{item.name}</td>
              <td data-label="角色"><span className="tag">{item.role === 'ADMIN' ? '管理员' : '车主'}</span></td>
              <td data-label="创建时间">{new Date(item.createdAt).toLocaleString('zh-CN')}</td>
              <td data-label="操作">{item.username !== 'admin' && <button type="button" className="btn btn-ghost btn-danger btn-small" disabled={busy} onClick={() => setConfirmation({id:item.id,kind:'account'})}>删除</button>}</td>
            </tr>)}</tbody>
          </table></div>
        )}
      </section>}
      {confirmation && <FormDialog title={confirmation.kind === 'account' ? '删除账号？' : confirmation.kind === 'vehicle' ? '删除车辆？' : '重置挪车链接？'} description={confirmation.kind === 'account' ? `将删除账号 ${users.find(u => u.id === confirmation.id)?.username || ''}，请确认操作。` : `${vehicles.find(v => v.id === confirmation.id)?.carPlate || '该车辆'} 的原二维码将失效。`} onClose={() => setConfirmation(null)}>
        <div className="dialog-actions"><button className="btn btn-secondary" type="button" onClick={() => setConfirmation(null)}>取消</button><button className="btn btn-destructive" type="button" onClick={() => {const {id,kind}=confirmation; setConfirmation(null); if (kind === 'account') handleDeleteUser(id); else if(kind === 'vehicle') handleDeleteVehicle(id); else handleRegenerate(id);}}>{confirmation.kind === 'regenerate' ? '确认重置' : '确认删除'}</button></div>
      </FormDialog>}
      {createOpen && <FormDialog title="添加账号" description="为车主或管理员创建登录账号。" busy={busy} onClose={closeCreate}>
          <form className="stack-form" onSubmit={handleCreateUser}>
            <label><span>账号</span><input value={userForm.username} onChange={(e) => setUserForm((prev) => ({ ...prev, username: e.target.value }))} required placeholder="例如：carowner01" /></label>
            <label><span>姓名</span><input value={userForm.name} onChange={(e) => setUserForm((prev) => ({ ...prev, name: e.target.value }))} placeholder="例如：张车主" /></label>
            <label><span>初始密码</span><input type="password" autoComplete="new-password" minLength={6} required value={userForm.password} onChange={(e) => setUserForm((prev) => ({ ...prev, password: e.target.value }))} placeholder="至少 6 位" /></label>
            <label><span>角色</span><select value={userForm.role} onChange={(e) => setUserForm((prev) => ({ ...prev, role: e.target.value as 'USER' | 'ADMIN' }))}><option value="USER">车主</option><option value="ADMIN">管理员</option></select></label>
            {userError && <Feedback tone="error">{userError}</Feedback>}
            <div className="dialog-actions"><button type="button" className="btn btn-secondary" disabled={busy} onClick={closeCreate}>取消</button><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? '正在创建…' : '创建账号'}</button></div>
          </form>
      </FormDialog>}
    </WorkspaceShell>
  );
};

export default AdminDashboard;
