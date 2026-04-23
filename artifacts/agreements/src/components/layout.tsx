import React from "react";
import { Link } from "wouter";
import { ClipboardSignature } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-primary font-medium hover:text-primary/80 transition-colors">
            <ClipboardSignature className="h-5 w-5" />
            <span className="text-lg tracking-tight font-semibold">Quick Agreements</span>
          </Link>
        </div>
      </header>
      <main className="flex-1 flex flex-col">{children}</main>
      <footer className="py-8 text-center text-sm text-muted-foreground">
        <div className="container mx-auto px-4">
          <p>Quick Agreements &copy; {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
}
