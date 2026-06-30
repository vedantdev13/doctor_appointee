import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useGetDoctorsQuery } from '../../features/doctor/doctorApi';
import DoctorCard from '../../components/common/DoctorCard';

const DoctorsListing = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialSearch = searchParams.get('search') || '';

  const [filters, setFilters] = useState({
    search: initialSearch,
    specialization: '',
    city: '',
    state: '',
    sort: ''
  });

  // Debounced search can be added later, currently passing filters directly
  const { data, isLoading, error } = useGetDoctorsQuery({
    page: 1,
    limit: 20,
    ...filters
  });

  // RTK Query wraps the response in data, and ApiResponse wraps it again in data.
  const responseData = data?.data || {};
  const doctors = responseData?.data || [];
  const total = responseData?.totalResults || 0;

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({ search: '', specialization: '', city: '', state: '', sort: '' });
  };

  return (
    <div className="bg-gray-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Find a Doctor</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">Book appointments with the best doctors in your city. Browse by specialization, location, and experience.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="w-full lg:w-1/4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-gray-900">Filters</h2>
                <button onClick={clearFilters} className="text-sm text-blue-600 hover:text-blue-800 font-medium">Clear All</button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Search Name or Clinic</label>
                  <input 
                    type="text" 
                    name="search"
                    value={filters.search}
                    onChange={handleFilterChange}
                    placeholder="e.g. Dr. Smith" 
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Specialization</label>
                  <select 
                    name="specialization"
                    value={filters.specialization}
                    onChange={handleFilterChange}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Specializations</option>
                    <option value="Cardiologist">Cardiologist</option>
                    <option value="Dermatologist">Dermatologist</option>
                    <option value="Neurologist">Neurologist</option>
                    <option value="Orthopedic">Orthopedic</option>
                    <option value="Pediatrician">Pediatrician</option>
                    <option value="Psychiatrist">Psychiatrist</option>
                    <option value="Dentist">Dentist</option>
                    <option value="General Physician">General Physician</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
                  <input 
                    type="text" 
                    name="city"
                    value={filters.city}
                    onChange={handleFilterChange}
                    placeholder="e.g. New York" 
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">State</label>
                  <input 
                    type="text" 
                    name="state"
                    value={filters.state}
                    onChange={handleFilterChange}
                    placeholder="e.g. New York" 
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Sort By</label>
                  <select 
                    name="sort"
                    value={filters.sort}
                    onChange={handleFilterChange}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Newest</option>
                    <option value="experience">Experience (High to Low)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Results Area */}
          <div className="w-full lg:w-3/4">
            <div className="mb-6 flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <p className="text-gray-700 font-medium">
                {isLoading ? 'Searching...' : `Found ${total} doctor${total !== 1 ? 's' : ''}`}
              </p>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <div className="text-xl text-gray-500 font-medium animate-pulse">Loading doctors...</div>
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-600 p-6 rounded-xl border border-red-100 text-center">
                Failed to load doctors. Please try again later.
              </div>
            ) : doctors.length === 0 ? (
              <div className="bg-white p-12 rounded-xl shadow-sm border border-gray-100 text-center flex flex-col items-center">
                <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {filters.city || filters.state ? 'No doctors found in this location.' : 'No doctors found'}
                </h3>
                <p className="text-gray-500 max-w-md">Try adjusting your filters or search terms to find what you're looking for.</p>
                <button onClick={clearFilters} className="mt-6 px-6 py-2 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100 transition">
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {doctors.map(doctor => (
                  <DoctorCard key={doctor._id} doctor={doctor} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorsListing;
