import { FormEvent, useEffect, useState } from 'react';
import QrModal from '../components/QrModal';
import { Brand, Feedback, Icon, Plate } from '../components/Interface';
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [garageError, setGarageError] = useState<string | null>(null);
  const [busyVehicle, setBusyVehicle] = useState<string | null>(null);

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
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      if (editingId) {
        const updated = await updateVehicle(editingId, form);
        setVehicles((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
        setSuccess('车辆信息已更新');
      } else {
        const created = await createVehicle(form);
        setVehicles((prev) => [created, ...prev]);
        setSuccess('添加成功');
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const beginEdit = (vehicle: VehicleRecord) => {
    setEditingId(vehicle.id);
    setError(null);
    setSuccess(null);
    document.getElementById('vehicle-form')?.scrollIntoView({ block: 'start' });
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
    if (!confirm('删除这辆车？现有挪车二维码将失效。')) return;
    void updateGarage(id, async () => {
      await deleteVehicle(id);
      setVehicles((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm();
    });
  };

  const handleRegenerate = (id: string) => {
    if (!confirm('重置挪车链接？已打印的二维码将失效。')) return;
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

  const currentType = types.find((type) => type.id === form.notifyType);

  return (
    <main className="workspace">
      <header className="workspace-header"><Brand /><div className="actions"><span className="tag workspace-role">车主管理</span><button className="btn btn-ghost" onClick={logout}>退出登录</button></div></header>
      <section className="workspace-hero">
        <div><span className="eyebrow"><span className="status-dot" /> 我的车库</span><h1>你好，{user?.name ?? '车主'}</h1><p>管理你车窗上的挪车码，决定路人怎么联系你。</p></div>
        <a className="btn btn-accent" href="#vehicle-form"><Icon name="plus" /> 添加车辆</a>
        <div className="hero-road" aria-hidden="true"><Icon name="car" size={102} /></div>
      </section>
      {toast && <div className="toast"><Feedback tone="success">{toast}</Feedback></div>}
      <div className="garage-layout">
        <section className="garage-board" aria-labelledby="garage-title">
          <div className="section-head"><div><span className="eyebrow">GARAGE</span><h2 id="garage-title">我的车辆</h2></div><span className="tag">{loading ? '载入中' : `${vehicles.length} 台`}</span></div>
          {garageError && <Feedback tone="error">{garageError}</Feedback>}
          {loading ? <div className="empty-state" role="status">正在加载车辆…</div> : vehicles.length === 0 ? (
            <div className="empty-state"><span className="state-icon"><Icon name="car" size={27} /></span><strong>还没有车辆</strong><p>添加第一辆车，就可以生成车窗挪车码。</p><a className="btn btn-secondary" href="#vehicle-form">添加车辆</a></div>
          ) : (
            <div className="vehicle-grid">
              {vehicles.map((vehicle) => (
                <article className="vehicle-card" key={vehicle.id}>
                  <div className="vehicle-card-top"><Plate>{vehicle.carPlate}</Plate><span className="tag">{types.find((type) => type.id === vehicle.notifyType)?.name ?? vehicle.notifyType}</span></div>
                  {vehicle.label && <h3>{vehicle.label}</h3>}
                  <p className="vehicle-meta"><Icon name="phone" size={16} />{vehicle.phone}</p>
                  <div className="vehicle-switches">
                    <button type="button" className="switch-row" role="switch" aria-checked={vehicle.notifyEnabled} disabled={busyVehicle !== null} onClick={() => handleToggle(vehicle, 'notifyEnabled')}><Icon name="bell" size={17} /><span>消息通知</span><span className="toggle-track" /></button>
                    <button type="button" className="switch-row" role="switch" aria-checked={vehicle.callEnabled} disabled={busyVehicle !== null} onClick={() => handleToggle(vehicle, 'callEnabled')}><Icon name="phone" size={17} /><span>电话通知</span><span className="toggle-track" /></button>
                  </div>
                  <div className="actions vehicle-actions">
                    <button type="button" className="btn btn-primary" onClick={() => showQr(vehicle)}><Icon name="qr" size={18} /> 二维码</button>
                    <button type="button" className="btn btn-secondary" onClick={() => handleCopy(vehicle.shareUrl)}><Icon name="link" size={18} /> 复制链接</button>
                  </div>
                  <div className="actions vehicle-subactions">
                    <button type="button" className="btn btn-ghost" onClick={() => beginEdit(vehicle)}>编辑</button>
                    <button type="button" className="btn btn-ghost" disabled={busyVehicle !== null} onClick={() => handleRegenerate(vehicle.id)}>重置链接</button>
                    <button type="button" className="btn btn-ghost btn-danger" disabled={busyVehicle !== null} onClick={() => handleDelete(vehicle.id)}>删除</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        <div className="garage-sidebar">
          <section className="panel" id="vehicle-form" aria-labelledby="vehicle-form-title">
            <div className="section-head"><div><span className="eyebrow">VEHICLE SETUP</span><h2 id="vehicle-form-title">{editingId ? '编辑车辆' : '添加车辆'}</h2></div><span className="state-icon"><Icon name="car" /></span></div>
            <form className="stack-form" onSubmit={handleSubmit}>
              <label><span>车牌号</span><input value={form.carPlate} onChange={(e) => setForm((prev) => ({ ...prev, carPlate: e.target.value }))} required placeholder="例如：粤A·12345" /></label>
              <label><span>车辆备注 <small>可选</small></span><input value={form.label} onChange={(e) => setForm((prev) => ({ ...prev, label: e.target.value }))} placeholder="例如：白色 SUV" /></label>
              <label><span>联系电话</span><input type="tel" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} required placeholder="请输入手机号" /></label>
              <label><span>通知方式</span><select value={form.notifyType} onChange={(e) => setForm((prev) => ({ ...prev, notifyType: e.target.value }))}>{types.length === 0 && <option value={form.notifyType}>{form.notifyType}</option>}{types.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></label>
              <label><span>通知配置</span><input value={form.notifyConfig} onChange={(e) => setForm((prev) => ({ ...prev, notifyConfig: e.target.value }))} required placeholder="按通知方式填写配置" />{currentType?.hint && <small>{currentType.hint}</small>}</label>
              <div className="vehicle-switches">
                <button className="switch-row" type="button" role="switch" aria-checked={form.notifyEnabled} onClick={() => toggleField('notifyEnabled', !form.notifyEnabled)}><Icon name="bell" size={17} /><span>消息通知</span><span className="toggle-track" /></button>
                <button className="switch-row" type="button" role="switch" aria-checked={form.callEnabled} onClick={() => toggleField('callEnabled', !form.callEnabled)}><Icon name="phone" size={17} /><span>电话通知</span><span className="toggle-track" /></button>
              </div>
              {error && <Feedback tone="error">{error}</Feedback>}
              {success && <Feedback tone="success">{success}</Feedback>}
              <div className="actions"><button className="btn btn-primary" type="submit" disabled={saving}>{saving ? '正在保存…' : editingId ? '保存变更' : '添加车辆'}</button>{editingId && <button type="button" className="btn btn-secondary" onClick={() => { resetForm(); setError(null); setSuccess(null); }}>取消</button>}</div>
            </form>
          </section>
          <details className="panel account-panel">
            <summary><Icon name="lock" /> 账号安全 <span className="muted">修改密码</span></summary>
            <form className="stack-form" onSubmit={handlePasswordChange}>
              <label><span>当前密码</span><input type="password" autoComplete="current-password" value={pwdOld} onChange={(e) => setPwdOld(e.target.value)} required /></label>
              <label><span>新密码</span><input type="password" autoComplete="new-password" value={pwdNew} onChange={(e) => setPwdNew(e.target.value)} minLength={6} required /></label>
              {pwdMsg && <Feedback tone={pwdMsg === '密码已更新' ? 'success' : 'error'}>{pwdMsg}</Feedback>}
              <button className="btn btn-secondary" type="submit" disabled={pwdSaving}>{pwdSaving ? '正在保存…' : '修改密码'}</button>
            </form>
          </details>
        </div>
      </div>
      {qrUrl && <QrModal qrUrl={qrUrl} onClose={() => setQrUrl(null)} />}
    </main>
  );
};

export default UserDashboard;
