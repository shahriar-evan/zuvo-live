"use client";

// "/" — laptops/PCs get the full website, phones get the app home.
import { AppColumn } from "@/components/AppColumn";
import { AppHome } from "@/components/AppHome";
import { Landing } from "@/components/Landing";

export default function Home() {
  return (
    <>
      <div className="hidden lg:block">
        <Landing />
      </div>
      <div className="lg:hidden">
        <AppColumn>
          <AppHome />
        </AppColumn>
      </div>
    </>
  );
}
