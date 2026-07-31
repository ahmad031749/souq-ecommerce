import { NavLink, Outlet, Navigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";

export const AdminLayout = () => {
  const { user } = useApp();
  if (!user || user.role !== "admin") return <Navigate to="/login" replace />;

  const link = "block px-4 py-2 rounded-xl text-sm";
  const active = ({ isActive }: { isActive: boolean }) =>
    `${link} ${isActive ? "bg-brand text-white" : "text-gray-700 dark:text-gray-200 hover:bg-brand-light"}`;

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 grid md:grid-cols-[200px_1fr] gap-8">
      <aside className="space-y-1">
        <NavLink to="/admin" end className={active}>Dashboard</NavLink>
        <NavLink to="/admin/products" className={active}>Products</NavLink>
        <NavLink to="/admin/categories" className={active}>Categories</NavLink>
        <NavLink to="/admin/hero" className={active}>Hero Section</NavLink>
      </aside>
      <section><Outlet /></section>
    </main>
  );
};
