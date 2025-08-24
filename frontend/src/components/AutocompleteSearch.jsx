import React, { useState, useEffect, useRef } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function AutocompleteSearch() {
    const [query, setQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [activeIndex, setActiveIndex] = useState(-1);
    const [showDropdown, setShowDropdown] = useState(false);

    const debounceTimer = useRef(null);
    const inputRef = useRef(null);
    const listRef = useRef(null);

    // Fetch suggestions with debounce
    useEffect(() => {
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        if (!query.trim()) {
            setSuggestions([]);
            setShowDropdown(false);
            return;
        }
        debounceTimer.current = setTimeout(() => {
            fetchSuggestions(query);
        }, 300);
        return () => clearTimeout(debounceTimer.current);
    }, [query]);

    const fetchSuggestions = async (q) => {
        setLoading(true);
        setError("");
        try {
            const res = await axios.get(
                `${API_BASE}/suggestions?prefix=${encodeURIComponent(q)}`
            );
            setSuggestions(res.data.suggestions || []);
            setActiveIndex(-1);
            setShowDropdown(true);
        } catch (err) {
            console.error(err);
            setError("Failed to fetch suggestions");
            setSuggestions([]);
            setShowDropdown(true);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (!suggestions.length) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((prev) =>
                prev < suggestions.length - 1 ? prev + 1 : 0
            );
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((prev) =>
                prev > 0 ? prev - 1 : suggestions.length - 1
            );
        } else if (e.key === "Enter" && activeIndex >= 0) {
            e.preventDefault();
            selectSuggestion(suggestions[activeIndex]);
        } else if (e.key === "Escape") {
            setShowDropdown(false);
            inputRef.current.blur();
        }
    };

    const selectSuggestion = (value) => {
        setQuery(value);
        setShowDropdown(false);
        inputRef.current.blur();
    };

    const highlightMatch = (text) => {
        const index = text.toLowerCase().indexOf(query.toLowerCase());
        if (index === -1) return text;
        return (
            <>
                {text.substring(0, index)}
                <span className="highlight">
                    {text.substring(index, index + query.length)}
                </span>
                {text.substring(index + query.length)}
            </>
        );
    };

    return (
        <div className="search-container" role="combobox" aria-expanded={showDropdown} aria-owns="suggestions-listbox">
            <div className="input-wrapper">
                <input
                    ref={inputRef}
                    id="search-input"
                    type="text"
                    placeholder="Start typing to search..."
                    aria-label="Search input"
                    aria-autocomplete="list"
                    aria-controls="suggestions-listbox"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                    className="search-input"
                />
                <div className="input-icon">
                    {!loading ? (
                        <svg
                            className="search-icon"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none" viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                d="M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z"
                            />
                        </svg>
                    ) : (
                        <div className="loading-spinner">
                            <div className="spinner"></div>
                        </div>
                    )}
                </div>
            </div>

            {showDropdown && (
                <div id="suggestions-dropdown" className={`suggestions-dropdown ${showDropdown ? "visible" : ""}`}>
                    {error ? (
                        <div id="error-message" className="error-message">{error}</div>
                    ) : (
                        <ul
                            id="suggestions-listbox"
                            className="suggestions-list"
                            role="listbox"
                            ref={listRef}
                        >
                            {suggestions.map((sug, idx) => (
                                <li
                                    key={sug}
                                    role="option"
                                    id={`suggestion-${idx}`}
                                    aria-selected={idx === activeIndex}
                                >
                                    <button
                                        className={`suggestion-item ${idx === activeIndex ? "active" : ""}`}
                                        style={{ animationDelay: `${idx * 0.03}s` }}
                                        onClick={() => selectSuggestion(sug)}
                                    >
                                        <div className="suggestion-content">
                                            <svg
                                                className="suggestion-icon"
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none" viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                                    d="M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />
                                            </svg>
                                            {highlightMatch(sug)}
                                        </div>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}

            <div
                id="keyboard-hints"
                className={`keyboard-hints ${showDropdown && suggestions.length > 0 ? "visible" : ""}`}
            >
                ↑↓ Navigate • ↵ Select • Esc Close
            </div>
        </div>
    );
}
