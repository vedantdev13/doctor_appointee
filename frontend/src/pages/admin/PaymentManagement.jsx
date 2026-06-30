import React, { useState } from 'react';
import { useGetAdminAppointmentsQuery, useGetDashboardStatsQuery } from '../../features/admin/adminApi';

const PaymentManagement = () => {
  const [page, setPage] = useState(1);
  const [paymentFilter, setPaymentFilter] = useState('');
  
  // Using appointments query because it contains all payment info per user rule
  const { data: appointmentsData, isLoading: appointmentsLoading } = useGetAdminAppointmentsQuery({ 
    page, 
    limit: 10, 
    paymentStatus: paymentFilter 
  });
  
  const { data: statsData, isLoading: statsLoading } = useGetDashboardStatsQuery();

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const StatCard = ({ title, value, color }) => (
    <div className={`rounded-xl shadow-sm border p-6 flex flex-col justify-center ${color}`}>
      <p className="text-sm font-semibold uppercase tracking-wider opacity-80">{title}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto animate-fade-in-up">
      <div className="mb-8 border-b border-gray-200 pb-5">
        <h1 className="text-3xl font-bold text-gray-900">Payments & Revenue</h1>
        <p className="text-gray-500 mt-2">Monitor platform revenue and successful transactions.</p>
      </div>

      {/* Revenue Stats */}
      {!statsLoading && statsData?.data && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Lifetime Revenue (Booking Vol)" 
            value={formatCurrency(statsData.data.totalRevenue)} 
            color="bg-indigo-50 text-indigo-700 border-indigo-100" 
          />
          <StatCard 
            title="Today's Revenue" 
            value={formatCurrency(statsData.data.todayRevenue)} 
            color="bg-blue-50 text-blue-700 border-blue-100" 
          />
          <StatCard 
            title="This Week" 
            value={formatCurrency(statsData.data.weeklyRevenue)} 
            color="bg-green-50 text-green-700 border-green-100" 
          />
          <StatCard 
            title="This Month" 
            value={formatCurrency(statsData.data.monthlyRevenue)} 
            color="bg-purple-50 text-purple-700 border-purple-100" 
          />
        </div>
      )}

      {/* Transactions Table */}
      <div className="mb-6 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl font-bold text-gray-900">Transaction History</h2>
        <select 
          className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
          value={paymentFilter}
          onChange={(e) => { setPaymentFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Payments</option>
          <option value="Completed">Completed</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction Info</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Participants</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Financials (INR)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {appointmentsLoading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-4 text-center text-gray-500">Loading transactions...</td>
                </tr>
              ) : appointmentsData?.data?.data?.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-4 text-center text-gray-500">No transactions found.</td>
                </tr>
              ) : (
                appointmentsData?.data?.data?.map((apt) => (
                  <tr key={apt._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">ID: {apt._id.slice(-6).toUpperCase()}</div>
                      <div className="text-xs text-gray-500 mt-1">Order: {apt.razorpayOrderId || 'N/A'}</div>
                      <div className="text-xs text-gray-500">PayID: {apt.razorpayPaymentId || 'N/A'}</div>
                      <div className="text-xs text-gray-400 mt-1">{apt.paymentDate ? new Date(apt.paymentDate).toLocaleString() : ''}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm">
                        <span className="font-medium text-gray-500">Dr. </span>
                        <span className="font-semibold text-gray-900">{apt.doctorId?.userId?.fullName}</span>
                      </div>
                      <div className="text-sm mt-1">
                        <span className="font-medium text-gray-500">Pt. </span>
                        <span className="font-semibold text-gray-900">{apt.patientId ? apt.patientId.fullName : (apt.patientSnapshot?.patientName || 'Deleted User')}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                        <span className="text-gray-500 text-right">Consultation:</span>
                        <span className="font-medium text-gray-900">{formatCurrency(apt.consultationFee)}</span>
                        
                        <span className="text-gray-500 text-right">Online (30%):</span>
                        <span className="font-medium text-blue-600">{formatCurrency(apt.bookingAmount)}</span>
                        
                        <span className="text-gray-500 text-right">Platform Share:</span>
                        <span className="font-medium text-green-600">{formatCurrency(apt.platformCommission)}</span>
                        
                        <span className="text-gray-500 text-right">Doctor Share:</span>
                        <span className="font-medium text-indigo-600">{formatCurrency(apt.doctorShare)}</span>
                        
                        <span className="text-gray-500 text-right mt-1 pt-1 border-t">Due at Clinic:</span>
                        <span className="font-bold text-gray-900 mt-1 pt-1 border-t">{formatCurrency(apt.remainingAmount)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${apt.paymentStatus === 'Completed' ? 'bg-green-100 text-green-800' : 
                          apt.paymentStatus === 'Refunded' ? 'bg-gray-100 text-gray-800' : 
                          apt.paymentStatus === 'Failed' ? 'bg-red-100 text-red-800' : 
                          'bg-yellow-100 text-yellow-800'}`}
                      >
                        {apt.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {appointmentsData?.data?.totalPages > 1 && (
          <div className="px-6 py-3 flex items-center justify-between border-t border-gray-200">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 border rounded text-sm disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-gray-500">Page {page} of {appointmentsData.data.totalPages}</span>
            <button 
              onClick={() => setPage(p => Math.min(appointmentsData.data.totalPages, p + 1))}
              disabled={page === appointmentsData.data.totalPages}
              className="px-3 py-1 border rounded text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentManagement;
