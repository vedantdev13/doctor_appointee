import React from 'react';
import { useGetDashboardStatsQuery } from '../../features/admin/adminApi';

const StatCard = ({ title, value, icon, color }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
    <div className={`p-4 rounded-lg ${color}`}>
      <span className="text-2xl" role="img" aria-label={title}>{icon}</span>
    </div>
    <div>
      <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{title}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const { data, isLoading, isError } = useGetDashboardStatsQuery();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[400px]">
        <div className="text-xl text-gray-500 font-medium animate-pulse">Loading dashboard...</div>
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="bg-red-50 text-red-600 p-4 rounded-lg font-medium border border-red-100 mt-6">
        Failed to load dashboard statistics.
      </div>
    );
  }

  const stats = data.data;

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="max-w-7xl mx-auto animate-fade-in-up">
      <div className="mb-8 border-b border-gray-200 pb-5">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 mt-2">Real-time statistics from the platform.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Doctors" 
          value={stats.totalDoctors} 
          icon="👨‍⚕️" 
          color="bg-blue-50 text-blue-600" 
        />
        <StatCard 
          title="Total Patients" 
          value={stats.totalPatients} 
          icon="👥" 
          color="bg-green-50 text-green-600" 
        />
        <StatCard 
          title="Total Appointments" 
          value={stats.totalAppointments} 
          icon="📅" 
          color="bg-purple-50 text-purple-600" 
        />
        <StatCard 
          title="Total Revenue" 
          value={formatCurrency(stats.totalRevenue)} 
          icon="💰" 
          color="bg-yellow-50 text-yellow-600" 
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Revenue Breakdown</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="border-l-4 border-blue-500 pl-4">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Today's Revenue</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{formatCurrency(stats.todayRevenue)}</p>
          </div>
          <div className="border-l-4 border-green-500 pl-4">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">This Week</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{formatCurrency(stats.weeklyRevenue)}</p>
          </div>
          <div className="border-l-4 border-purple-500 pl-4">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">This Month</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{formatCurrency(stats.monthlyRevenue)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
