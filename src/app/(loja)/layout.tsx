import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function LojaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="view">{children}</main>
      <Footer />
    </>
  );
}
