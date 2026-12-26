import { FormDialog } from './FormDialog';
import { Icon, Plate } from './Interface';

export default function QrModal({ qrUrl, plate, onClose }: { qrUrl: string; plate?: string; onClose: () => void }) {
  return (
    <FormDialog title="挪车二维码" description="打印后请贴在车窗内侧。" onClose={onClose}>
      <div className="qr-frame">
        {plate && <Plate>{plate}</Plate>}
        <img src={qrUrl} alt="挪车二维码" width={320} height={320} />
        <a className="btn btn-primary" href={qrUrl} download="move-my-car-qr.png"><Icon name="down" size={19} /> 保存二维码</a>
      </div>
    </FormDialog>
  );
}
