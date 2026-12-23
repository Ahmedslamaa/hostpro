import Link from "next/link";
import type { ReactNode } from "react";

export const GUIDE_CSS = `
  .gd { min-height: 100vh; background: #FFF8F3; color: #2A0E1B; }
  .gd-wrap { max-width: 860px; margin: 0 auto; padding: 0 28px 56px; }
  .gd-top { display: flex; align-items: center; justify-content: space-between; padding: 20px 0; }
  .gd-back { font-size: 14px; font-weight: 600; color: #2A0E1B; text-decoration: none; padding: 8px 16px; border-radius: 999px; border: 1px solid #EFE3E6; background: #fff; }
  .gd-back:hover { border-color: #C51950; color: #C51950; }
  .gd-crumbs { font-size: 13px; color: #8A6B77; margin: 8px 0 0; }
  .gd-crumbs a { color: #8A6B77; text-decoration: none; }
  .gd-crumbs a:hover { color: #C51950; }
  .gd-eyebrow { display: inline-flex; margin-top: 28px; font-size: 12.5px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase;
    color: #2A0E1B; background: linear-gradient(120deg, #F6DE84, #E0B84A); padding: 7px 14px; border-radius: 999px; }
  .gd h1 { font-size: clamp(30px, 4.2vw, 46px); line-height: 1.1; letter-spacing: -0.03em; margin: 18px 0 14px; }
  .gd-lead { font-size: 18.5px; line-height: 1.6; color: #5C3A47; margin: 0; }
  .gd-meta { font-size: 13.5px; color: #8A6B77; margin: 14px 0 0; }
  .gd-warn { margin: 26px 0 0; padding: 14px 18px; border-radius: 16px; background: #FBEEF2; border: 1px solid #F3D3DE; font-size: 14.5px; line-height: 1.6; color: #5C0A22; }
  .gd-body h2 { font-size: 26px; letter-spacing: -0.02em; line-height: 1.2; margin: 42px 0 12px; }
  .gd-body p, .gd-body li { font-size: 16.5px; line-height: 1.75; color: #4A2E39; }
  .gd-body p { margin: 0 0 14px; }
  .gd-body ul, .gd-sources ul { padding-left: 22px; margin: 0 0 14px; list-style: disc; }
  .gd-body table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 14px; overflow: hidden; border: 1px solid #F1E4E8; margin: 6px 0 14px; font-size: 15.5px; }
  .gd-body th, .gd-body td { text-align: left; padding: 11px 16px; border-bottom: 1px solid #F1E4E8; }
  .gd-body th { background: #FBEEF2; font-weight: 700; color: #5C0A22; }
  .gd-sources { margin-top: 40px; font-size: 14.5px; color: #6B4A57; }
  .gd-sources a { color: #96123B; }
  .gd-cta { margin: 48px 0 0; border-radius: 26px; padding: 36px; text-align: center; color: #fff;
    background: radial-gradient(120% 140% at 85% 0%, #7A1236 0%, #3A0E1F 55%, #2A0E1B 100%); }
  .gd-cta h2 { font-size: 25px; margin: 0 0 8px; letter-spacing: -0.02em; }
  .gd-cta p { color: rgba(255,255,255,.78); margin: 0 0 20px; }
  .gd-related { margin-top: 36px; font-size: 14.5px; }
  .gd-related a { color: #96123B; font-weight: 600; margin-right: 16px; text-decoration: none; }
  .gd-related a:hover { text-decoration: underline; }
  .gd-cards { display: grid; gap: 14px; margin-top: 30px; }
  .gd-card { display: block; background: #fff; border: 1px solid #F1E4E8; border-radius: 20px; padding: 22px 24px; text-decoration: none; color: #2A0E1B; transition: border-color .2s, transform .2s; }
  .gd-card:hover { border-color: #C51950; transform: translateY(-2px); }
  .gd-card b { font-size: 19px; letter-spacing: -0.01em; }
  .gd-card p { margin: 8px 0 0; color: #6B4A57; line-height: 1.55; }
  @media (max-width: 640px) { .gd-cta { padding: 28px 20px; } .gd-body th, .gd-body td { padding: 9px 10px; } }
`;

export function GuideLayout({ crumb, children }: { crumb?: { label: string }; children: ReactNode }) {
  return (
    <div className="gd">
      <style dangerouslySetInnerHTML={{ __html: GUIDE_CSS }} />
      <div className="gd-wrap">
        <header className="gd-top">
          <Link href="/" style={{ textDecoration: "none" }}>
            <span className="hp-wordmark" style={{ fontSize: 22 }}>Host <span className="hp-wordmark-pro">Pro</span></span>
          </Link>
          <Link href="/" className="gd-back">← Retour au site</Link>
        </header>
        <nav className="gd-crumbs" aria-label="Fil d'Ariane">
          <Link href="/">Accueil</Link> › {crumb ? <><Link href="/guides">Guides</Link> › <span>{crumb.label}</span></> : <span>Guides</span>}
        </nav>
        {children}
      </div>
    </div>
  );
}
