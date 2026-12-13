import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { fetchPublicVehicle, notifyVehicle, callVehicle } from '../api/public';
import type { PublicVehicle } from '../types';
import { Brand, Feedback, Icon, Plate } from '../components/Interface';

type Notice = { text: string; tone: 'success' | 'error' | 'info' };

function responseMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return error instanceof Error ? error.message : fallback;
  const payload = error.response?.data;
  const raw = payload?.message ?? payload;
  if (typeof raw !== 'string') return fallback;
  try {
    const decoded: unknown = JSON.parse(raw);
    if (decoded && typeof decoded === 'object' && 'message' in decoded && typeof decoded.message === 'string') return decoded.message;
  } catch {
    return raw || fallback;
  }
  return raw || fallback;
}

function VehicleContact({ shareCode }: { shareCode: string }) {
  const [vehicle, setVehicle] = useState<PublicVehicle | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Notice | null>(null);
  const [pending, setPending] = useState<'notify' | 'call' | null>(null);

  useEffect(() => {
    let current = true;
    fetchPublicVehicle(shareCode)
      .then((data) => { if (current) setVehicle(data); })
      .catch((err: unknown) => {
        if (current) setError(axios.isAxiosError(err) && err.response?.status === 404
          ? '没找到这辆车。二维码可能已更新，请核对后再试。'
          : '暂时无法获取车辆信息，请检查网络后重试。');
      })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [shareCode]);

  const handleNotify = async () => {
    if (pending || !vehicle?.notifyEnabled) return;
    setPending('notify');
    setFeedback(null);
    try {
      const result = await notifyVehicle(shareCode, message.trim());
      setFeedback({
        tone: result.rateLimited ? 'info' : 'success',
        text: result.message ?? (result.rateLimited ? '请稍等片刻，再发送通知。' : '已通知车主，感谢配合。')
      });
    } catch (err) {
      setFeedback({ tone: 'error', text: responseMessage(err, '发送失败，请重试。') });
    } finally {
      setPending(null);
    }
  };

  const handleCall = async () => {
    if (pending || !vehicle?.callEnabled) return;
    setPending('call');
    setFeedback(null);
    try {
      const phoneNumber = await callVehicle(shareCode);
      window.location.href = `tel:${phoneNumber}`;
      setFeedback({ tone: 'info', text: '已打开拨号界面。' });
    } catch (err) {
      setFeedback({ tone: 'error', text: responseMessage(err, '暂时无法获取电话。') });
    } finally {
      setPending(null);
    }
  };

  return (
    <main className="contact-shell">
      <header className="contact-top"><Brand /><span className="tag"><span className="status-dot" /> 扫码联系车主</span></header>
      <section className="contact-card">
        {loading ? (
          <div className="contact-state" role="status"><span className="state-icon"><Icon name="car" size={30} /></span><h1>正在查找车辆</h1><p>正在读取车窗上的二维码信息…</p></div>
        ) : !vehicle ? (
          <div className="contact-state"><span className="state-icon"><Icon name="alert" size={30} /></span><h1>暂时无法联系车主</h1><p>{error ?? '这条车辆链接无效。'}</p><a className="btn btn-secondary" href={window.location.href}>重新加载</a></div>
        ) : (
          <>
            <div className="contact-hero">
              <span className="eyebrow"><span className="status-dot" /> 挪车联系卡</span>
              <h1>需要挪车？</h1>
              <p>选一种方式联系车主，不用先登录。</p>
              <div className="contact-vehicle"><h2><Plate>{vehicle.carPlate}</Plate></h2>{vehicle.label && <p>{vehicle.label}</p>}</div>
              <div className="contact-parking" aria-hidden="true"><span>P</span><Icon name="car" size={92} /></div>
            </div>
            <div className="contact-actions">
              {vehicle.notifyEnabled && <button className="btn btn-primary action-btn" onClick={handleNotify} disabled={pending !== null}><Icon name="bell" size={22} />{pending === 'notify' ? '正在发送…' : '发送通知'}<Icon name="arrow" size={18} /></button>}
              {vehicle.callEnabled && <button className="btn btn-secondary action-btn" onClick={handleCall} disabled={pending !== null}><Icon name="phone" size={22} />{pending === 'call' ? '正在打开…' : '拨打电话'}<Icon name="arrow" size={18} /></button>}
              {!vehicle.notifyEnabled && !vehicle.callEnabled && <Feedback>车主暂未开启联系渠道。</Feedback>}
              {feedback && <Feedback tone={feedback.tone}>{feedback.text}</Feedback>}
              {vehicle.notifyEnabled && <details className="message-box">
                <summary>给车主留句话 <span>可选</span></summary>
                <label><span className="sr-only">留言</span><textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={200} placeholder="例如：您好，我的车被挡住了，麻烦挪一下。" /></label>
                <span className="char-count">{message.length} / 200</span>
              </details>}
              <p className="privacy-note"><Icon name="lock" size={15} /> 此页面不会直接展示车主电话。</p>
            </div>
          </>
        )}
      </section>
      <footer className="contact-footer"><span>MOVE MY CAR · 挪一下</span><Link to="/login">我是车主 <Icon name="arrow" size={15} /></Link></footer>
    </main>
  );
}

export default function PublicVehiclePage() {
  const { shareCode } = useParams();
  return <VehicleContact key={shareCode} shareCode={shareCode ?? ''} />;
}
