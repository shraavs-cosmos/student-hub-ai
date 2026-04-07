"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard", icon: "⚡" },
  { href: "/chat", label: "AI Coach", icon: "💬" },
  { href: "/flashcards", label: "Flashcards", icon: "🃏" },
  { href: "/upload", label: "Notes", icon: "📁" },
  { href: "/datasets", label: "Datasets", icon: "📊" },
  { href: "/login", label: "Login", icon: "🔐" },
];

export default function Navbar() {
  const pathname = usePathname();
  return (
    <nav className="navbar">
      <Link href="/" className="nav-logo gradient-text">
        🎓 Student AI Hub
      </Link>
      <ul className="nav-links">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className={pathname === l.href ? "active" : ""}
            >
              <span>{l.icon}</span>
              <span>{l.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
