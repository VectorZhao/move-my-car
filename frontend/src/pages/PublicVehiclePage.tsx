import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { fetchPublicVehicle, notifyVehicle, callVehicle } from '../api/public';
import type { PublicVehicle } from '../types';
import { Brand, Feedback, Icon, Plate } from '../components/Interface';
import './contact.css';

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

function ParkingBay() {
  return (
    <svg className="parking-bay" viewBox="0 0 360 142" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="bay-paint" x2="1" y2=".25">
          <stop stopColor="#08796a"/><stop offset=".24" stopColor="#77e4c6"/>
          <stop offset=".72" stopColor="#39bda4"/><stop offset="1" stopColor="#006456"/>
        </linearGradient>
        <linearGradient id="bay-glass" x2=".7" y2="1">
          <stop stopColor="#092f35"/><stop offset=".6" stopColor="#397877"/><stop offset="1" stopColor="#0a3b40"/>
        </linearGradient>
      </defs>
      <g stroke="white" strokeWidth="2.5" opacity=".8">
        <path d="M-100 16H460M33 16v130M327 16v130"/>
        <path d="M131 146V16h98v130" strokeWidth="4"/>
        <path d="M52 28h15m30 0h15m38 0h15m30 0h15m38 0h15m30 0h15" strokeWidth="6" strokeLinecap="round"/>
      </g>
      <g className="bay-car" transform="translate(180 34)">
        <path fill="url(#bay-paint)" stroke="#dcfff8" d="M-32 100V27Q-32 1 0 1T32 27v73q0 23-32 23t-32-23Z"/>
        <path d="M-29 42l-8 4m66-4 8 4" stroke="#068674" strokeWidth="5" strokeLinecap="round"/>
        <path fill="url(#bay-glass)" d="M-26 31Q0 20 26 31L20 50Q0 46-20 50Zm0 7 4 18v26l-5 9Zm52 0-4 18v26l5 9Zm-47 49q21 4 42 0l4 16q-25 7-50 0Z"/>
        <path d="M-25 15l10-7m40 7L15 8" stroke="white" strokeWidth="3" strokeLinecap="round"/>
        <path d="M-17 55q17-4 34 0v27q-17 4-34 0Z" fill="#ffffff26" stroke="#ffffff60"/>
      </g>
    </svg>
  );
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
    <main className="move-contact">
      <Brand />
      <section className="contact-sheet" aria-label="联系车主">
        {loading ? (
          <div className="contact-status" role="status">
            <Icon name="car" size={32} />
            <h1>正在查找车辆…</h1>
          </div>
        ) : !vehicle ? (
          <div className="contact-status">
            <Icon name="alert" size={32} />
            <h1>暂时无法联系车主</h1>
            <p role="alert">{error ?? '这条车辆链接无效。'}</p>
            <a className="btn btn-secondary" href={window.location.href}>重新加载</a>
          </div>
        ) : (
          <>
            <header className="contact-bay">
              <ParkingBay />
              <h1 aria-label={`车牌号 ${vehicle.carPlate}`}><Plate>{vehicle.carPlate}</Plate></h1>
              {vehicle.label && <p>{vehicle.label}</p>}
            </header>
            <div className="contact-controls">
              {vehicle.notifyEnabled && (
                <details>
                  <summary>
                    <Icon name="edit" size={17} />
                    {message.trim() ? '编辑留言' : '添加留言'}
                    <span>{message.length ? `${message.length} / 200` : '选填'}</span>
                    <Icon name="chevron" size={17} />
                  </summary>
                  <textarea aria-label="给车主留言，最多 200 字" value={message}
                    onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={200}
                    placeholder="您好，我的车被挡住了，麻烦挪一下。" />
                </details>
              )}
              {vehicle.notifyEnabled && (
                <button className="btn btn-primary" onClick={handleNotify} disabled={pending !== null}>
                  <Icon name="bell" size={23} />{pending === 'notify' ? '正在发送…' : '通知车主'}
                </button>
              )}
              {vehicle.callEnabled && (
                <button className={`btn ${vehicle.notifyEnabled ? 'btn-secondary' : 'btn-primary'}`}
                  onClick={handleCall} disabled={pending !== null}>
                  <Icon name="phone" size={23} />{pending === 'call' ? '正在打开…' : '拨打电话'}
                </button>
              )}
              {!vehicle.notifyEnabled && !vehicle.callEnabled && <Feedback>车主暂未开启联系渠道。</Feedback>}
              {feedback && <Feedback tone={feedback.tone}>{feedback.text}</Feedback>}
            </div>
          </>
        )}
      </section>
      <Link to="/login">我是车主 <Icon name="arrow" size={16} /></Link>
    </main>
  );
}

export default function PublicVehiclePage() {
  const { shareCode } = useParams();
  return <VehicleContact key={shareCode} shareCode={shareCode ?? ''} />;
}
