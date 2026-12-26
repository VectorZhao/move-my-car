import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate, Location } from 'react-router-dom';
import { loginRequest } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { Brand, Feedback, Icon, ParkingArt } from '../components/Interface';

type LoginMode = 'user' | 'admin';

const LoginPage: React.FC<{ mode?: LoginMode }> = ({ mode = 'user' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const message = (location.state as { message?: string } | undefined)?.message;
  const isAdminMode = mode === 'admin';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = await loginRequest(identifier, password);
      if (isAdminMode && payload.user.role !== 'ADMIN') {
        setError('请使用管理员账号登录');
        return;
      }
      login(payload);
      const from = (location.state as { from?: Location })?.from;
      navigate(from?.pathname ?? (payload.user.role === 'ADMIN' ? '/admin' : '/dashboard'), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="signin-shell">
      <section className="signin-poster" aria-label="挪一下">
        <Brand />
        <div className="poster-copy">
          <p>车窗一张码，<br /><strong>挪车不留电话。</strong></p>
          <span>对方扫码后，可一键通知你挪车。</span>
        </div>
        <ParkingArt />
      </section>
      <section className="signin-form" aria-labelledby="signin-title">
        <h1 id="signin-title">{isAdminMode ? '管理员登录' : '欢迎回来'}</h1>
        <p className="muted">{isAdminMode ? '登录后管理车辆、分享链接和账号。' : '登录后管理车辆、通知方式和车窗二维码。'}</p>
        <form className="stack-form" onSubmit={handleSubmit}>
          <label>
            账号
            <span className="signin-input">
              <Icon name="user" size={19} />
              <input value={identifier} onChange={(e) => setIdentifier(e.target.value)}
                placeholder={isAdminMode ? '管理员账号' : '请输入车主账号'}
                autoComplete="username" autoCapitalize="none" required />
            </span>
          </label>
          <div className="field">
            <label htmlFor="login-password">密码</label>
            <span className="signin-input password-field">
              <Icon name="lock" size={19} />
              <input id="login-password" value={password} onChange={(e) => setPassword(e.target.value)}
                type={showPassword ? 'text' : 'password'} placeholder="请输入密码" autoComplete="current-password" required />
              <button type="button" className="btn btn-ghost icon-btn" aria-label={showPassword ? '隐藏密码' : '显示密码'}
                aria-pressed={showPassword} onClick={() => setShowPassword(v => !v)}>
                <Icon name={showPassword ? 'eyeOff' : 'eye'} size={19} />
              </button>
            </span>
          </div>
          {error && <Feedback tone="error">{error}</Feedback>}
          {!error && message && <Feedback>{message}</Feedback>}
          <button className="btn btn-primary" disabled={loading} type="submit">
            {loading ? '正在登录…' : '登录'}<Icon name="arrow" />
          </button>
        </form>
        <p className="signin-switch">
          <Link to={isAdminMode ? '/login' : '/admin/login'}>
            <Icon name={isAdminMode ? 'car' : 'users'} size={17} />
            {isAdminMode ? '返回车主登录' : '管理员入口'} <Icon name="chevron" size={15} />
          </Link>
        </p>
      </section>
    </main>
  );
};

export default LoginPage;
