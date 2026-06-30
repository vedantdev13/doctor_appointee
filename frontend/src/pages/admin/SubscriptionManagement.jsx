import React, { useState } from 'react';
import { useGetAdminDoctorsQuery, useUpdateDoctorSubscriptionMutation } from '../../features/admin/adminApi';
import toast from 'react-hot-toast';

const SubscriptionManagement = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  
  const { data, isLoading, refetch } = useGetAdminDoctorsQuery({ page, limit: 10, search });
  const [updateSubscription, { isLoading: isUpdating }] = useUpdateDoctorSubscriptionMutation();

  const handleSubscriptionUpdate = async (id, name, status, plan, daysToAdd) => {
    try {
      const now = new Date();
      let expiryDate = new Date();
      
      if (daysToAdd) {
        expiryDate.setDate(expiryDate.getDate() + daysToAdd);
      } else {
        expiryDate = null; // Waived or Suspended usually has no active expiry constraint
      }

      const body = {
        subscriptionStatus: status,
        subscriptionPlan: plan,
        subscriptionStartDate: now.toISOString(),
        subscriptionExpiryDate: expiryDate ? expiryDate.toISOString() : null,
      };

      await updateSubscription({ id, ...body }).unwrap();
      toast.success(`Subscription updated for ${name}`);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update subscription');
    }
  };

  const getRemainingDays = (expiryDate) => {
    if (!expiryDate) return 'N/A';
    const diff = new Date(expiryDate).getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 3600 * 24));
    return days > 0 ? `${days} days` : 'Expired';
  };

  return (
    <div className="max-w-7xl mx-auto animate-fade-in-up">
      <div className="mb-8 border-b border-gray-200 pb-5 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Subscription Management</h1>
          <p className="text-gray-500 mt-2">Manage doctor platform subscriptions and access plans.</p>
        </div>
        <div className="w-full sm:w-1/3">
          <input 
            type="text" 
            placeholder="Search doctors..." 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Validity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Manual Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-gray-500">Loading subscriptions...</td>
                </tr>
              ) : data?.data?.data?.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-gray-500">No doctors found.</td>
                </tr>
              ) : (
                data?.data?.data?.map((doctor) => (
                  <tr key={doctor._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          <img className="h-10 w-10 rounded-full object-cover" src={doctor.userId?.profileImage || 'https://via.placeholder.com/40'} alt="" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{doctor.userId?.fullName}</div>
                          <div className="text-sm text-gray-500">{doctor.userId?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-gray-900">{doctor.subscriptionPlan || 'None'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {doctor.subscriptionStatus === 'Active' ? (
                        <>
                          <div className="text-sm text-gray-900">Expires: {new Date(doctor.subscriptionExpiryDate).toLocaleDateString()}</div>
                          <div className="text-sm text-gray-500 font-medium">Rem: {getRemainingDays(doctor.subscriptionExpiryDate)}</div>
                        </>
                      ) : (
                        <div className="text-sm text-gray-500">N/A</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${doctor.subscriptionStatus === 'Active' ? 'bg-green-100 text-green-800' : 
                          doctor.subscriptionStatus === 'Waived' ? 'bg-blue-100 text-blue-800' : 
                          doctor.subscriptionStatus === 'Suspended' ? 'bg-red-100 text-red-800' : 
                          'bg-gray-100 text-gray-800'}`}
                      >
                        {doctor.subscriptionStatus || 'Waived'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        {doctor.subscriptionStatus !== 'Active' && (
                          <button 
                            disabled={isUpdating}
                            onClick={() => handleSubscriptionUpdate(doctor._id, doctor.userId?.fullName, 'Active', 'Standard Monthly', 30)} 
                            className="px-3 py-1 bg-green-50 text-green-600 rounded hover:bg-green-100"
                          >
                            Activate (30d)
                          </button>
                        )}
                        {doctor.subscriptionStatus === 'Active' && (
                          <button 
                            disabled={isUpdating}
                            onClick={() => handleSubscriptionUpdate(doctor._id, doctor.userId?.fullName, 'Active', 'Standard Monthly', 30)} 
                            className="px-3 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                          >
                            Extend (30d)
                          </button>
                        )}
                        {doctor.subscriptionStatus !== 'Waived' && (
                          <button 
                            disabled={isUpdating}
                            onClick={() => handleSubscriptionUpdate(doctor._id, doctor.userId?.fullName, 'Waived', 'Free Trial', null)} 
                            className="px-3 py-1 bg-gray-50 text-gray-600 rounded hover:bg-gray-100"
                          >
                            Waive Fee
                          </button>
                        )}
                        {doctor.subscriptionStatus !== 'Suspended' ? (
                          <button 
                            disabled={isUpdating}
                            onClick={() => handleSubscriptionUpdate(doctor._id, doctor.userId?.fullName, 'Suspended', doctor.subscriptionPlan, null)} 
                            className="px-3 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100"
                          >
                            Suspend
                          </button>
                        ) : (
                          <button 
                            disabled={isUpdating}
                            onClick={() => handleSubscriptionUpdate(doctor._id, doctor.userId?.fullName, 'Active', doctor.subscriptionPlan, 30)} 
                            className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100"
                          >
                            Reactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination placeholder */}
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

export default SubscriptionManagement;
