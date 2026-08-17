import { Outlet } from 'react-router-dom';
import AppSidebar from './AppSidebar';
import FloatingSOSButton from './FloatingSOSButton';
import TopBar from './TopBar';

export default function AppLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 p-4 lg:p-6 overflow-auto perspective-container">
          <Outlet />
        </main>
      </div>
      <FloatingSOSButton />
    </div>
  );
}