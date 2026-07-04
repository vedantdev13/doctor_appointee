import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  useGetAdminDoctorsQuery, 
  useApproveDoctorMutation, 
  useRejectDoctorMutation,
  useSuspendDoctorMutation,
  useReactivateDoctorMutation,
  useRemoveDoctorMutation
} from '../../features/admin/adminApi';
import toast from 'react-hot-toast';

const DoctorManagement = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showRemoved, setShowRemoved] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, action: null, id: null, name: null });
  
  const { data, isLoading, refetch } = useGetAdminDoctorsQuery({ page, limit: 10, search, status: showRemoved ? 'Removed' : undefined });
  const [approveDoctor] = useApproveDoctorMutation();
  const [rejectDoctor] = useRejectDoctorMutation();
  const [suspendDoctor] = useSuspendDoctorMutation();
  const [reactivateDoctor] = useReactivateDoctorMutation();
  const [removeDoctor] = useRemoveDoctorMutation();

  const handleActionClick = (action, id, name) => {
    if (['suspend', 'reactivate', 'remove'].includes(action)) {
      setConfirmModal({ isOpen: true, action, id, name });
    } else {
      executeAction(action, id, name);
    }
  };

  const executeAction = async (action, id, name) => {
    try {
      if (action === 'approve') await approveDoctor(id).unwrap();
      if (action === 'reject') await rejectDoctor(id).unwrap();
      if (action === 'suspend') await suspendDoctor(id).unwrap();
      if (action === 'reactivate') await reactivateDoctor(id).unwrap();
      if (action === 'remove') await removeDoctor(id).unwrap();
      
      toast.success(`Action successful on ${name}`);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Action failed');
    } finally {
      setConfirmModal({ isOpen: false, action: null, id: null, name: null });
    }
  };

  return (
    <div className="max-w-7xl mx-auto animate-fade-in-up">
      <div className="mb-8 border-b border-gray-200 pb-5 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Doctor Management</h1>
          <p className="text-gray-500 mt-2">Manage all doctors on the platform.</p>
        </div>
        <div className="w-full sm:w-auto flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <input 
            type="text" 
            placeholder="Search doctors..." 
            className="w-full sm:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <label className="flex items-center space-x-2 text-sm text-gray-700 cursor-pointer">
            <input 
              type="checkbox" 
              checked={showRemoved} 
              onChange={(e) => {
                setShowRemoved(e.target.checked);
                setPage(1);
              }} 
              className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer" 
            />
            <span>Show Removed Doctors</span>
          </label>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specialization</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-gray-500">Loading doctors...</td>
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
                      <div className="text-sm text-gray-900">{doctor.specialization}</div>
                      <div className="text-sm text-gray-500">{doctor.experienceYears} yrs experience</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{doctor.clinicName}</div>
                      <div className="text-sm text-gray-500">{doctor.city}{doctor.state ? `, ${doctor.state}` : ''}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {doctor.status === 'Removed' ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                          Removed
                        </span>
                      ) : doctor.status === 'Suspended' || doctor.isSuspended ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                          Suspended
                        </span>
                      ) : doctor.status === 'Pending' || !doctor.isApprovedByAdmin ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Pending Approval
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                      {(doctor.status === 'Pending' || (!doctor.status && !doctor.isApprovedByAdmin)) && doctor.status !== 'Removed' && (
                        <>
                          <button onClick={() => handleActionClick('approve', doctor._id, doctor.userId?.fullName)} className="text-green-600 hover:text-green-900">Approve</button>
                          <button onClick={() => handleActionClick('reject', doctor._id, doctor.userId?.fullName)} className="text-red-600 hover:text-red-900">Reject</button>
                        </>
                      )}
                      
                      {(doctor.status === 'Active' || (!doctor.status && doctor.isApprovedByAdmin && !doctor.isSuspended)) && (
                        <button onClick={() => handleActionClick('suspend', doctor._id, doctor.userId?.fullName)} className="text-red-600 hover:text-red-900">Suspend</button>
                      )}
                      
                      {(doctor.status === 'Suspended' || (!doctor.status && doctor.isSuspended)) && (
                        <>
                          <button onClick={() => handleActionClick('reactivate', doctor._id, doctor.userId?.fullName)} className="text-blue-600 hover:text-blue-900">Reactivate</button>
                          <button onClick={() => handleActionClick('remove', doctor._id, doctor.userId?.fullName)} className="text-gray-600 hover:text-gray-900">Remove</button>
                        </>
                      )}

                      <Link 
                        to={`/admin/doctors/${doctor._id}/edit`} 
                        className="text-gray-500 hover:text-blue-600 transition-colors p-2 rounded-full hover:bg-blue-50 flex items-center justify-center"
                        title="Edit Doctor"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                      </Link>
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

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl animate-fade-in-up">
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {confirmModal.action === 'remove' ? 'Remove Doctor' : 
               confirmModal.action === 'suspend' ? 'Suspend Doctor' : 
               'Reactivate Doctor'}
            </h3>
            <p className="text-gray-600 mb-6">
              {confirmModal.action === 'remove' 
                ? 'This doctor will be removed from the platform. Existing appointments, payments, reviews and database records will remain preserved. This action can be reversed later if required.' 
                : confirmModal.action === 'suspend' 
                ? 'Are you sure you want to suspend this doctor? They will not be able to log in or receive new bookings.'
                : 'Are you sure you want to reactivate this doctor? They will regain full access to the platform.'}
            </p>
            <div className="flex justify-end space-x-3">
              <button 
                onClick={() => setConfirmModal({ isOpen: false, action: null, id: null, name: null })}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => executeAction(confirmModal.action, confirmModal.id, confirmModal.name)}
                className={`px-4 py-2 rounded-lg text-white font-medium transition-colors ${
                  confirmModal.action === 'remove' ? 'bg-gray-800 hover:bg-gray-900' :
                  confirmModal.action === 'suspend' ? 'bg-red-600 hover:bg-red-700' :
                  'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {confirmModal.action === 'remove' ? 'Remove' : 
                 confirmModal.action === 'suspend' ? 'Suspend' : 'Reactivate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorManagement;
