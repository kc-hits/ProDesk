import { Outlet } from "react-router-dom";
import Navbar from "../components/home/Navbar";
import Footer from "../components/layout/Footer";
const MainLayout = () => {
  return (
    <div dir="rtl" className="min-h-screen bg-[#08090d] text-white">
      <Navbar />

      <main>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default MainLayout;