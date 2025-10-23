"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";

const RESULTS_PER_PAGE = 7;

const FuzzySearchResults = ({ query, results }) => {
    const [page, setPage] = useState(0);

    if (results === null)
        return (
            <div className="p-4 text-center text-gray-400">
                <Loader2 className="animate-spin inline-block" size={20} /> Searching...
            </div>
        );

    if (results.length === 0 && query)
        return (
            <div className="p-4 text-center text-gray-400">
                No results for "{query}"
            </div>
        );

    if (results.length === 0 && !query) return null;

    const startIndex = page * RESULTS_PER_PAGE;
    const endIndex = startIndex + RESULTS_PER_PAGE;
    const pageResults = results.slice(startIndex, endIndex);

    const totalPages = Math.ceil(results.length / RESULTS_PER_PAGE);

    return (
        <div className="mt-3 bg-secondary-900/60 border border-gray-700 rounded-xl p-3 max-h-96 overflow-y-auto backdrop-blur-md">
            {pageResults.map((r, i) => {
                const label = r.title || r.name || `Result ${startIndex + i + 1}`;
                const href = r.url || r.link || r.href || r.path || r.slug || null;

                return (
                    <div
                        key={i + startIndex}
                        className="flex items-center justify-between p-2 border-b border-gray-700 text-gray-300 hover:text-white cursor-pointer"
                    >
                        <div className="text-sm leading-tight text-gray-300 truncate-2-lines">
                            {label}
                        </div>

                        {href && (
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="ml-3 text-gray-300 hover:text-white"
                                aria-label={`Open ${label} in new tab`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 3h7v7m0-7L10 14" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21H3V3h7" opacity="0" />
                                </svg>
                            </a>
                        )}
                    </div>
                );
            })}

            {results.length > RESULTS_PER_PAGE && (
                <div className="flex justify-between mt-2 text-sm text-gray-400">
                    <button
                        onClick={() => setPage((p) => Math.max(p - 1, 0))}
                        disabled={page === 0}
                        className={`px-2 py-1 rounded hover:bg-gray-700 ${page === 0 ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                    >
                        Prev
                    </button>
                    <span>
                        Page {page + 1} of {totalPages}
                    </span>
                    <button
                        onClick={() => setPage((p) => Math.min(p + 1, totalPages - 1))}
                        disabled={page === totalPages - 1}
                        className={`px-2 py-1 rounded hover:bg-gray-700 ${page === totalPages - 1 ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default FuzzySearchResults;
