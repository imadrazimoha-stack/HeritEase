import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

interface LayoutProps {
  children: React.ReactNode;
  transparentNav?: boolean;
  showCtaBanner?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  transparentNav = false,
  showCtaBanner = true,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      <Navbar transparentOnTop={transparentNav} />
      <main className="flex-1 relative">{children}</main>
      <Footer showCtaBanner={showCtaBanner} />
    </div>
  );
};
