import React from "react";
import { Search } from "lucide-react";

export default function SearchBar({
  searchValue,
  setSearchValue,
  placeholder = "search..."
}) {
  return (
    <div className="flex justify-end">
      <label className="field-box flex items-center gap-2 w-full sm:w-80 h-9 px-3 rounded-xl border border-gray-200 bg-gray-50 focus-within:bg-white focus-within:border-green-600 transition-colors">
        <Search size={15} className="text-gray-400 shrink-0" />
        <input
          type="text"
          aria-label="Search"
          value={searchValue}
          placeholder={placeholder}
          onChange={(e) => setSearchValue(e.target.value)}
          className="flex-1 min-w-0 bg-transparent text-xs font-medium text-gray-800 placeholder:text-gray-400 outline-none"
        />
      </label>
    </div>
  );
}
