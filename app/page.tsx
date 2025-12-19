import { InkeepScript } from "./components/inkeep-script";

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-2xl font-bold mb-4">Zendesk UI with Inkeep</h1>
      <p className="text-gray-600">Press Cmd+K to open search or use the chat button</p>
      <InkeepScript />
    </main>
  );
}
