import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-4 lg:pb-14 lg:pt-8">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
