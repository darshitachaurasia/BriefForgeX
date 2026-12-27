import { useHealth } from "@/hooks/use-health";
export function StatusPage() {
  const status = useHealth();
  return (
    <main>
      <h1>BriefForgeX</h1>
      <p role="status">API {status}</p>
    </main>
  );
}
