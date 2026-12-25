import './login-brand.css';
import { BrandLogo } from '@/components/ui/brand-logo';
import { LoginFeatures } from './login-features';

export function LoginBrand() {
  return <section className="login-brand">
    {/* eslint-disable-next-line @next/next/no-img-element -- decorative full-bleed cover */}
    <img className="login-cover" src="/brand/login-cover.jpg" alt="Tàu container Megaworld Shipping chở đầy hàng đang chạy trên biển" />
    <BrandLogo className="login-logo" />
    <div className="login-intro">
      <h1>Hệ thống quản lý giá&nbsp;cước vận&nbsp;tải&nbsp;biển</h1>
      <p>Cập nhật giá nhanh. Không nhầm giá cũ. Khách tự tra cứu.</p>
      <LoginFeatures />
    </div>
  </section>;
}
