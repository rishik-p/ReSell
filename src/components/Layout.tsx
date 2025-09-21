import { Outlet } from "react-router-dom";
import { Navigation } from "./Navigation";
import { ThemeProvider } from "./ThemeProvider";

export const Layout = () => {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background transition-colors duration-300">
        <Navigation />
        <main className="pt-20">
          <Outlet />
        </main>
      </div>
    </ThemeProvider>
  );
};