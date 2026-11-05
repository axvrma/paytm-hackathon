import { Link } from "react-router-dom";
import { ArrowUpRight, Sun, Moon } from "lucide-react";
import { useApp } from "../app/state";
import { Brand } from "./ui";
export default function PublicHeader() {
  const { state, toggleTheme } = useApp();
  return (
    <header className="public-header">
      <Brand />
      <nav aria-label="Public navigation">
        <Link to="/story">The story</Link>
        <a
          className="github-nav"
          href="https://github.com/axvrma/paytm-hackathon"
          target="_blank"
          rel="noreferrer"
        >
          GitHub <ArrowUpRight size={14} />
        </a>
        <button
          className="icon-button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {state.theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <Link className="button small-button" to="/app">
          Open workspace <ArrowUpRight size={14} />
        </Link>
      </nav>
    </header>
  );
}
