import { FormEvent, useEffect, useState } from 'react';
import QrModal from '../components/QrModal';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { FormDialog } from '../components/FormDialog';
import { Feedback, Icon, Plate } from '../components/Interface';
import { useAuth } from '../context/AuthContext';
import {
  fetchVehicles,
  fetchNotifyTypes,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  regenerateShareCode
} from '../api/vehicles';
import { NotifyTypeOption, VehicleRecord } from '../types';
import { changePasswordRequest } from '../api/auth';

const tabs = [{id:'garage',label:'我的车辆',icon:'car'},{id:'security',label:'账号安全',icon:'lock'}] as const;
type Tab = (typeof tabs)[number]['id'];
const defaultForm = {
  label: '',
  carPlate: '',
  phone: '',
  notifyType: 'BARK',
  notifyConfig: '',
  notifyEnabled: true,
  callEnabled: true
};

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [types, setTypes] = useState<NotifyTypeOption[]>([]);
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [showNotifyConfig, setShowNotifyConfig] = useState(false);
  const [tab, setTab] = useState<Tab>('garage');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [garageError, setGarageError] = useState<string | null>(null);
  const [busyVehicle, setBusyVehicle] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{id:string; kind:'delete'|'regenerate'} | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const [pwdOld, setPwdOld] = useState('');
  const [pwdNew, setPwdNew] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);

  const toggleField = (field: 'notifyEnabled' | 'callEnabled', value: boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePasswordChange = async (event: FormEvent) => {
    event.preventDefault();
    setPwdMsg(null);
    setPwdSaving(true);
    try {
      if (!pwdOld || !pwdNew) {
        setPwdMsg('请填写完整');
        return;
      }
      await changePasswordRequest(pwdOld, pwdNew);
      setPwdMsg('密码已更新');
      setPwdOld('');
      setPwdNew('');
    } catch (err) {
      setPwdMsg(err instanceof Error ? err.message : '修改失败');
    } finally {
      setPwdSaving(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const [typeOptions, vehicleList] = await Promise.all([fetchNotifyTypes(), fetchVehicles()]);
        setTypes(typeOptions);
        setVehicles(vehicleList);
        setForm((prev) => ({ ...prev, notifyType: typeOptions[0]?.id ?? 'BARK' }));
      } catch (err) {
        setGarageError(err instanceof Error ? err.message : '加载车辆失败');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const resetForm = () => {
    setForm((prev) => ({ ...defaultForm, notifyType: prev.notifyType || 'BARK' }));
    setEditingId(null);
    setShowNotifyConfig(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        const updated = await updateVehicle(editingId, form);
        setVehicles((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
        setToast('车辆信息已更新');
      } else {
        const created = await createVehicle(form);
        setVehicles((prev) => [created, ...prev]);
        setToast('车辆已添加');
      }
      resetForm();
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const beginEdit = (vehicle: VehicleRecord) => {
    setEditingId(vehicle.id);
    setShowNotifyConfig(false);
    setError(null);
    setFormOpen(true);
    setForm({
      label: vehicle.label ?? '',
      carPlate: vehicle.carPlate,
      phone: vehicle.phone,
      notifyType: vehicle.notifyType,
      notifyConfig: vehicle.notifyConfig,
      notifyEnabled: vehicle.notifyEnabled,
      callEnabled: vehicle.callEnabled
    });
  };

  const updateGarage = async (id: string, action: () => Promise<void>) => {
    if (busyVehicle) return;
    setBusyVehicle(id);
    setGarageError(null);
    try {
      await action();
    } catch (err) {
      setGarageError(err instanceof Error ? err.message : '操作失败，请重试。');
    } finally {
      setBusyVehicle(null);
    }
  };

  const handleDelete = (id: string) => {
    void updateGarage(id, async () => {
      await deleteVehicle(id);
      setVehicles((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm();
    });
  };

  const handleRegenerate = (id: string) => {
    void updateGarage(id, async () => {
      const updated = await regenerateShareCode(id);
      setVehicles((prev) => prev.map((item) => (item.id === id ? updated : item)));
      setToast('挪车链接已重置，请重新打印二维码。');
    });
  };

  const handleToggle = (vehicle: VehicleRecord, field: 'notifyEnabled' | 'callEnabled') => {
    void updateGarage(vehicle.id, async () => {
      const updated = await updateVehicle(vehicle.id, { [field]: !vehicle[field] });
      setVehicles((prev) => prev.map((item) => (item.id === vehicle.id ? updated : item)));
    });
  };

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setToast('链接已复制');
    } catch (err) {
      setGarageError(err instanceof Error ? err.message : '复制失败');
    }
  };

  const showQr = async (vehicle: VehicleRecord) => {
    try {
      const { default: QRCode } = await import('qrcode');
      const dataUrl = await QRCode.toDataURL(vehicle.shareUrl, { width: 320 });
      setQrUrl(dataUrl);
    } catch {
      setGarageError('二维码生成失败，请刷新页面后重试。');
    }
  };

  const openAdd = () => { resetForm(); setError(null); setFormOpen(true); };
  const closeForm = () => { if (!saving) { setFormOpen(false); resetForm(); setError(null); } };
  const enabledCount = vehicles.filter(v => v.notifyEnabled || v.callEnabled).length;
  const currentType = types.find((type) => type.id === form.notifyType);

  return (
    <WorkspaceShell items={[...tabs]} selected={tab} onSelect={setTab} name={user?.name || user?.username} role="车主" onLogout={logout}>
      {toast && <div className="toast"><Feedback tone="success">{toast}</Feedback></div>}
      {tab === 'garage' ? <>
        <section className="page-heading"><div><h1>我的车辆</h1><p>管理车窗联系码与通知方式。</p></div><button type="button" className="btn btn-primary" onClick={openAdd}><Icon name="plus" size={18}/> 添加车辆</button></section>
        <div className="garage-summary"><div className="summary-block"><span className="state-icon"><Icon name="car"/></span><div><small>登记车辆</small><strong>{loading ? '—' : vehicles.length}<span> 辆</span></strong></div></div><div className="summary-block"><span className="state-icon"><Icon name="bell"/></span><div><small>联系渠道已开启</small><strong>{loading ? '—' : enabledCount}<span> 辆</span></strong></div></div><div className="summary-tip"><Icon name="qr" size={23}/><span>打印挪车二维码，放在车窗内侧。</span></div></div>
        <section className="garage-board" aria-labelledby="garage-title">
          <div className="section-head"><div><h2 id="garage-title">车辆列表</h2><p>{loading ? '正在加载' : `共 ${vehicles.length} 辆车辆`}</p></div></div>
          {garageError && <Feedback tone="error">{garageError}</Feedback>}
          {loading ? <div className="empty-state" role="status">正在加载车辆…</div> : vehicles.length === 0 ? (
            <div className="empty-state"><span className="state-icon"><Icon name="car" size={27} /></span><strong>还没有车辆</strong><p>添加第一辆车，就可以生成车窗挪车码。</p><button type="button" className="btn btn-secondary" onClick={openAdd}>添加车辆</button></div>
          ) : (
            <div className="vehicle-grid">
              {vehicles.map((vehicle) => (
                <article className="vehicle-card" key={vehicle.id}>
                  <div className="vehicle-card-top"><span className="vehicle-symbol"><Icon name="car" size={27}/></span><div className="vehicle-id"><h3>{vehicle.label || '我的车辆'}</h3><Plate>{vehicle.carPlate}</Plate></div><span className={`tag ${vehicle.notifyEnabled || vehicle.callEnabled ? 'tag-on' : ''}`}><span className="status-dot"/>{vehicle.notifyEnabled || vehicle.callEnabled ? '可联系' : '已关闭'}</span></div>
                  <p className="vehicle-meta"><Icon name="phone" size={16} />{vehicle.phone}<span className="meta-divider"/>{types.find(type => type.id === vehicle.notifyType)?.name ?? vehicle.notifyType}</p>
                  <div className="vehicle-switches">
                    <button type="button" className="switch-row" role="switch" aria-checked={vehicle.notifyEnabled} disabled={busyVehicle !== null} onClick={() => handleToggle(vehicle, 'notifyEnabled')}><Icon name="bell" size={17} /><span>消息通知</span><span className="toggle-track" /></button>
                    <button type="button" className="switch-row" role="switch" aria-checked={vehicle.callEnabled} disabled={busyVehicle !== null} onClick={() => handleToggle(vehicle, 'callEnabled')}><Icon name="phone" size={17} /><span>电话通知</span><span className="toggle-track" /></button>
                  </div>
                  <div className="actions vehicle-actions">
                    <button type="button" className="btn btn-primary" onClick={() => showQr(vehicle)}><Icon name="qr" size={18} /> 二维码</button>
                    <button type="button" className="btn btn-secondary" onClick={() => handleCopy(vehicle.shareUrl)}><Icon name="link" size={18} /> 复制链接</button>
                  </div>
                  <div className="actions vehicle-subactions">
                    <button type="button" className="btn btn-ghost" onClick={() => beginEdit(vehicle)}><Icon name="edit" size={15}/> 编辑</button>
                    <button type="button" className="btn btn-ghost" disabled={busyVehicle !== null} onClick={() => setConfirmation({id:vehicle.id, kind:'regenerate'})}>重置链接</button>
                    <button type="button" className="btn btn-ghost btn-danger" disabled={busyVehicle !== null} onClick={() => setConfirmation({id:vehicle.id, kind:'delete'})}>删除</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </> : <>
      <section className="page-heading"><div><h1>账号安全</h1><p>管理登录密码，保护你的车辆信息。</p></div></section>
      <section className="panel security-panel">
        <div className="section-head"><div><h2>修改密码</h2><p>使用至少 6 位的新密码。</p></div><span className="state-icon"><Icon name="lock"/></span></div>
        <form className="stack-form" onSubmit={handlePasswordChange}>
          <label><span>当前密码</span><input type="password" autoComplete="current-password" value={pwdOld} onChange={(e) => setPwdOld(e.target.value)} required /></label>
          <label><span>新密码</span><input type="password" autoComplete="new-password" value={pwdNew} onChange={(e) => setPwdNew(e.target.value)} minLength={6} required /></label>
          {pwdMsg && <Feedback tone={pwdMsg === '密码已更新' ? 'success' : 'error'}>{pwdMsg}</Feedback>}
          <button className="btn btn-primary" type="submit" disabled={pwdSaving}>{pwdSaving ? '正在保存…' : '修改密码'}</button>
        </form>
      </section></>}
      {formOpen && <FormDialog title={editingId ? '编辑车辆' : '添加车辆'} description="设置车牌、联系方式及挪车通知。" busy={saving} onClose={closeForm}>
            <form className="stack-form" onSubmit={handleSubmit}>
              <label><span>车牌号</span><input value={form.carPlate} onChange={(e) => setForm((prev) => ({ ...prev, carPlate: e.target.value }))} required placeholder="例如：粤A·12345" /></label>
              <label><span>车辆备注 <small>可选</small></span><input value={form.label} onChange={(e) => setForm((prev) => ({ ...prev, label: e.target.value }))} placeholder="例如：白色 SUV" /></label>
              <label><span>联系电话</span><input type="tel" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} required placeholder="请输入手机号" /></label>
              <label><span>通知方式</span><select value={form.notifyType} onChange={(e) => setForm((prev) => ({ ...prev, notifyType: e.target.value }))}>{types.length === 0 && <option value={form.notifyType}>{form.notifyType}</option>}{types.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></label>
              <div className="field"><label htmlFor="notify-config">通知配置</label><span className="password-field"><input id="notify-config" value={form.notifyConfig} type={showNotifyConfig ? 'text' : 'password'} autoComplete="off" onChange={(e) => setForm((prev) => ({ ...prev, notifyConfig: e.target.value }))} required placeholder="按通知方式填写配置" /><button type="button" className="btn btn-ghost icon-btn" aria-label={showNotifyConfig ? '隐藏通知配置' : '显示通知配置'} aria-pressed={showNotifyConfig} onClick={() => setShowNotifyConfig(v => !v)}><Icon name={showNotifyConfig ? 'eyeOff' : 'eye'} size={19}/></button></span>{currentType?.hint && <small>{currentType.hint}</small>}</div>
              <div className="vehicle-switches">
                <button className="switch-row" type="button" role="switch" aria-checked={form.notifyEnabled} onClick={() => toggleField('notifyEnabled', !form.notifyEnabled)}><Icon name="bell" size={17} /><span>消息通知</span><span className="toggle-track" /></button>
                <button className="switch-row" type="button" role="switch" aria-checked={form.callEnabled} onClick={() => toggleField('callEnabled', !form.callEnabled)}><Icon name="phone" size={17} /><span>电话通知</span><span className="toggle-track" /></button>
              </div>
              {error && <Feedback tone="error">{error}</Feedback>}
              <div className="dialog-actions"><button type="button" className="btn btn-secondary" disabled={saving} onClick={closeForm}>取消</button><button className="btn btn-primary" type="submit" disabled={saving}>{saving ? '正在保存…' : editingId ? '保存变更' : '添加车辆'}</button></div>
            </form>
      </FormDialog>}
      {confirmation && <FormDialog title={confirmation.kind === 'delete' ? '删除车辆？' : '重置挪车链接？'} description={`${vehicles.find(v => v.id === confirmation.id)?.carPlate || '该车辆'} 的现有二维码将失效。`} onClose={() => setConfirmation(null)}>
        <div className="dialog-actions"><button className="btn btn-secondary" type="button" onClick={() => setConfirmation(null)}>取消</button><button className="btn btn-destructive" type="button" onClick={() => { const {id,kind} = confirmation; setConfirmation(null); kind === 'delete' ? handleDelete(id) : handleRegenerate(id); }}>{confirmation.kind === 'delete' ? '确认删除' : '确认重置'}</button></div>
      </FormDialog>}
      {qrUrl && <QrModal qrUrl={qrUrl} onClose={() => setQrUrl(null)} />}
    </WorkspaceShell>
  );
};

export default UserDashboard;
