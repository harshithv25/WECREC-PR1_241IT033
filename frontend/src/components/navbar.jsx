"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import FuzzySearchResults from "./fuzzysearchresults";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState(null);
  const [debounceTimeout, setDebounceTimeout] = useState(null);
  const path = usePathname();

  const toggleNavbar = () => setIsOpen(!isOpen);
  const toggleSearch = () => setShowSearch(!showSearch);
  const searchRef = useRef(null);

  useEffect(() => {
    setIsOpen(false);
  }, [path]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    if (debounceTimeout) clearTimeout(debounceTimeout);

    const timeout = setTimeout(async () => {
      setResults(null); // show loading
      try {
        const backendUrl = process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337';
        const res = await fetch(
          `${backendUrl}/api/global-search?query=${encodeURIComponent(searchQuery)}`
        );
        const data = await res.json();
        setResults(data.results || []);
      } catch (err) {
        console.error("Search failed:", err);
        setResults([]);
      }
    }, 1000);

    setDebounceTimeout(timeout);
  }, [searchQuery]);

  useEffect(() => {
    if (!showSearch) return;

    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearch(false);
      }
    };

    const handleKey = (e) => {
      if (e.key === "Escape") setShowSearch(false);
    };

    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [showSearch]);

  return (
    <div className="fixed top-4 inset-x-0 z-50">
      <div className="max-w-2xl mx-auto px-8">
        <div className="relative flex items-center justify-center gap-3">
          <div className="relative flex flex-col w-full md:p-3 p-1 mx-auto ring-1 uppercase ring-gray-700 backdrop-blur-xl backdrop-filter rounded-xl md:rounded-full md:items-center md:justify-between md:flex-row bg-secondary-900/50">
            <div className="flex flex-row items-center justify-between md:justify-start">
              <a
                className="text-primary-100 hover:text-primary-50 gap-4 items-center inline-flex font-bold ml-2 text-xl transition-all ease-in-out duration-300"
                href="/"
                style={{ textTransform: "none" }}
              >
                WebClub
              </a>
              <button
                onClick={toggleNavbar}
                className="inline-flex items-center justify-center p-2 text-white hover:text-primary-200 focus:outline-none focus:text-white md:hidden"
                aria-controls="navbar-default"
                aria-expanded={isOpen ? "true" : "false"}
              >
                <svg
                  className="w-6 h-6"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  {isOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>

            <nav
              id="navbar-default"
              className={`${isOpen ? "block" : "hidden"
                } md:flex md:items-end md:justify-center md:flex-row md:pb-0 pb-5`}
            >
              <ul className="space-y-4 py-1 list-none text-xs text-gray-500 md:space-y-0 md:ml-auto items-center md:inline-flex justify-center text-center md:text-left gap-3">
                <li><Link href="/events" className="hover:text-white">Events</Link></li>
                <li><Link href="/blogs" className="hover:text-white">Blogs</Link></li>
                <li><Link href="/members" className="hover:text-white">Members</Link></li>
                <li><Link href="/hackclub_nitk" className="hover:text-white">HackClub</Link></li>
                <li>
                  <a
                    href="https://linktr.ee/wecnitk"
                    target="_blank"
                    className="py-2 w-auto px-4 border-2 h-8 rounded-full text-white duration-200 focus:ring-offset-2 ring-2"
                  >
                    Linktree
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <button
            onClick={toggleSearch}
            className="p-3 rounded-full ring-1 ring-gray-700 bg-secondary-900/70 hover:bg-secondary-800 text-white"
          >
            <Search size={16} />
          </button>
        </div>

        {showSearch && (
          <div className="mt-3 w-full" ref={searchRef}>
            <input
              type="text"
              placeholder="Search..."
              className="w-full p-3 rounded-md bg-gray-800 text-white border border-gray-700 focus:outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            <FuzzySearchResults
              query={searchQuery}
              results={results}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
