import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0b0e11] text-[#eaecef]">
      <Navbar />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-[#eaecef] bg-[#fafafa] text-[#181a20]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2 font-semibold">
            <img src="/logo.svg" alt="StockSmart" className="h-5 w-5" />
            <span>StockSmart Inventory &amp; Sales Tracker</span>
          </div>
          <p className="text-[#707a8a]">
            Integer paise accounting · Weighted average cost · IST (UTC+05:30)
          </p>
        </div>
      </footer>
    </div>
  );
}
