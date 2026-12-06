import { Suspense } from "react";
import { VerifyEmailContent } from "./verify-content";

export const metadata = { title: "Vérification email" };

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
