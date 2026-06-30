import React, { useState } from 'react';
import { useGetAdminAppointmentsQuery } from '../../features/admin/adminApi';

const AppointmentManagement = () => {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  
  const { data, isLoading } = useGetAdminAppointmentsQuery({ 
    page, 
    limit: 10, 
    status: statusFilter,
    paymentStatus: paymentFilter
  });

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  return (
    <div className="max-w-7xl mx-auto animate-fade-in-up">
      <div className="mb-8 border-b border-gray-200 pb-5 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Appointment Management</h1>
          <p className="text-gray-500 mt-2">Monitor all platform appointments and payments.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <select 
            className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          
          <select 
            className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            value={paymentFilter}
            onChange={(e) => { setPaymentFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Payments</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-gray-500">Loading appointments...</td>
                </tr>
              ) : data?.data?.data?.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-gray-500">No appointments found matching filters.</td>
                </tr>
              ) : (
                data?.data?.data?.map((apt) => (
                  <tr key={apt._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{apt.appointmentDate}</div>
                      <div className="text-sm text-gray-500">{apt.timeSlot}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 flex-shrink-0">
                          <img className="h-8 w-8 rounded-full object-cover" src={apt.doctorId?.userId?.profileImage || 'https://via.placeholder.com/40'} alt="" />
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{apt.doctorId?.userId?.fullName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 flex-shrink-0">
                          <img className="h-8 w-8 rounded-full object-cover" src={apt.patientId?.profileImage || 'https://via.placeholder.com/40'} alt="" />
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{apt.patientId ? apt.patientId.fullName : (apt.patientSnapshot?.patientName || 'Deleted User')}</div>
                          <div className="text-xs text-gray-500">{apt.patientId ? apt.patientId.phoneNumber : (apt.patientSnapshot?.patientPhone || 'N/A')}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${apt.status === 'Completed' ? 'bg-green-100 text-green-800' : 
                          apt.status === 'Cancelled' ? 'bg-red-100 text-red-800' : 
                          apt.status === 'Confirmed' ? 'bg-blue-100 text-blue-800' : 
                          'bg-yellow-100 text-yellow-800'}`}
                      >
                        {apt.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{formatCurrency(apt.consultationFee)}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-md 
                          ${apt.paymentStatus === 'Completed' ? 'bg-green-100 text-green-800' : 
                            apt.paymentStatus === 'Refunded' ? 'bg-gray-100 text-gray-800' : 
                            'bg-yellow-100 text-yellow-800'}`}
                        >
                          {apt.paymentStatus}
                        </span>
                        {apt.paymentStatus === 'Completed' && (
                          <span className="text-xs text-gray-500">
                            Paid: {formatCurrency(apt.bookingAmount)}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {data?.data?.totalPages > 1 && (
          <div className="px-6 py-3 flex items-center justify-between border-t border-gray-200">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 border rounded text-sm disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-gray-500">Page {page} of {data.data.totalPages}</span>
            <button 
              onClick={() => setPage(p => Math.min(data.data.totalPages, p + 1))}
              disabled={page === data.data.totalPages}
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

export default AppointmentManagement;
