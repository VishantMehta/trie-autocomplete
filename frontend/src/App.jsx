import React from "react";
import AutocompleteSearch from "./components/AutocompleteSearch";
import DarkToggle from "./components/DarkToggle";
import "./index.css";

export default function App() {
  return (
    <div className="container">
      <header className="header">
        <h1 className="title">Trie Autocomplete</h1>
        <p className="subtitle">Real-time suggestions powered by Trie data structure</p>
        <div style={{ marginTop: "1rem" }}>
          <DarkToggle />
        </div>
      </header>

      <main className="main">
        <AutocompleteSearch />
      </main>

      <footer className="footer">
        <p>Type to see Trie-powered autocomplete in action</p>
      </footer>
    </div>
  );
}
