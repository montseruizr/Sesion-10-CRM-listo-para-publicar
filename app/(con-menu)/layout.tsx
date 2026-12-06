import MenuLateral from "@/components/MenuLateral";

export default function LayoutConMenu({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <MenuLateral />
      <div className="flex-1 overflow-x-auto">{children}</div>
    </div>
  );
}
