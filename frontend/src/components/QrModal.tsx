import { useEffect, useRef } from 'react';
import { Icon } from './Interface';

export default function QrModal({ qrUrl, onClose }: { qrUrl: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);

  return (
    <dialog
      ref={ref}
      className="qr-dialog"
      aria-labelledby="qr-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="qr-frame">
        <button className="btn btn-ghost icon-btn qr-close" type="button" aria-label="关闭" onClick={onClose}><Icon name="close" /></button>
        <span className="tag"><Icon name="qr" size={17} /> 车窗联系卡</span>
        <h2 id="qr-title">挪车二维码</h2>
        <p className="muted">保存并打印，贴在车窗内侧。扫码即可联系车主。</p>
        <img src={qrUrl} alt="QR" width={320} height={320} />
        <a className="btn btn-primary" href={qrUrl} download="move-my-car-qr.png"><Icon name="down" size={19} /> 保存二维码</a>
      </div>
    </dialog>
  );
}
