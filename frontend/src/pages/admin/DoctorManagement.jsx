import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  useGetAdminDoctorsQuery, 
  useApproveDoctorMutation, 
  useRejectDoctorMutation,
  useSuspendDoctorMutation,
  useReactivateDoctorMutation
} from '../../features/admin/adminApi';
import toast from 'react-hot-toast';

const DoctorManagement = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  
  const { data, isLoading, refetch } = useGetAdminDoctorsQuery({ page, limit: 10, search });
  const [approveDoctor] = useApproveDoctorMutation();
  const [rejectDoctor] = useRejectDoctorMutation();
  const [suspendDoctor] = useSuspendDoctorMutation();
  const [reactivateDoctor] = useReactivateDoctorMutation();

  const handleAction = async (action, id, name) => {
    try {
      if (action === 'approve') await approveDoctor(id).unwrap();
      if (action === 'reject') await rejectDoctor(id).unwrap();
      if (action === 'suspend') await suspendDoctor(id).unwrap();
      if (action === 'reactivate') await reactivateDoctor(id).unwrap();
      
      toast.success(`Action successful on ${name}`);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Action failed');
    }
  };

  return (
    <div className="max-w-7xl mx-auto animate-fade-in-up">
      <div className="mb-8 border-b border-gray-200 pb-5 flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Doctor Management</h1>
          <p className="text-gray-500 mt-2">Manage all doctors on the platform.</p>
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
                      {doctor.isSuspended ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                          Suspended
                        </span>
                      ) : !doctor.isApprovedByAdmin ? (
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
                      {!doctor.isApprovedByAdmin && (
                        <>
                          <button onClick={() => handleAction('approve', doctor._id, doctor.userId?.fullName)} className="text-green-600 hover:text-green-900">Approve</button>
                          <button onClick={() => handleAction('reject', doctor._id, doctor.userId?.fullName)} className="text-red-600 hover:text-red-900">Reject</button>
                        </>
                      )}
                      
                      {doctor.isApprovedByAdmin && !doctor.isSuspended && (
                        <button onClick={() => handleAction('suspend', doctor._id, doctor.userId?.fullName)} className="text-red-600 hover:text-red-900">Suspend</button>
                      )}
                      
                      {doctor.isSuspended && (
                        <button onClick={() => handleAction('reactivate', doctor._id, doctor.userId?.fullName)} className="text-blue-600 hover:text-blue-900">Reactivate</button>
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
    </div>
  );
};

export default DoctorManagement;
