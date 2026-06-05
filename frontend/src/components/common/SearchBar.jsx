import React, { useState } from 'react';
import Button from './Button';

const SearchBar = ({ onSearch, placeholder = "Search for doctors or clinics..." }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(searchTerm);
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-3xl mx-auto shadow-md rounded-md">
      <input
        type="text"
        className="flex-grow px-6 py-4 text-lg border-2 border-r-0 border-gray-300 rounded-l-md focus:outline-none focus:border-blue-500"
        placeholder={placeholder}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        aria-label="Search"
      />
      <button
        type="submit"
        className="px-8 py-4 bg-blue-600 text-white text-lg font-bold rounded-r-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        Search
      </button>
    </form>
  );
};

export default SearchBar;
