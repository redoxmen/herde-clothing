import { Suspense } from "react";
import LoginForm from "@/components/site/LoginForm";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
