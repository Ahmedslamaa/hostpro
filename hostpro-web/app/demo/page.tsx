"use client";
import { useEffect } from "react";

/** Page de démo — redirige vers /api/v1/auth/demo qui pose un vrai cookie JWT */
export default function DemoPage() {
  useEffect(() => {
    window.location.href = "/api/v1/auth/demo";
  }, []);

  return (
    <div className="min-h-screen bg-[#F5EAEC] flex items-center justify-center">
      <div className="text-center">
        <div className="font-black text-3xl tracking-[-0.02em] flex items-center gap-2 justify-center mb-4">
          <span className="text-[#2A0E1B]">HOST</span>
          <span className="bg-[#C51950] text-white px-2 py-[3px] rounded-[6px] tracking-[0.02em]">PRO</span>
        </div>
        <p className="text-[#8A6B76] text-sm">Chargement de la démo Enterprise…</p>
        <div className="mt-4 w-8 h-8 border-2 border-[#C51950] border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    </div>
  );
}
