import React, { useState, useEffect } from 'react';
import { useGetMyDoctorProfileQuery, useToggleAutoPayMutation } from '../../features/doctor/doctorApi';
import toast from 'react-hot-toast';

const DoctorSubscription = () => {
  const { data, isLoading, refetch } = useGetMyDoctorProfileQuery();
  const [toggleAutoPay, { isLoading: isToggling }] = useToggleAutoPayMutation();

  const doctor = data?.data?.doctor || data?.doctor || {};
  const [autoPay, setAutoPay] = useState(doctor.autoPayEnabled || false);

  useEffect(() => {
    if (doctor.autoPayEnabled !== undefined) {
      setAutoPay(doctor.autoPayEnabled);
    }
  }, [doctor.autoPayEnabled]);

  const subscriptionStatus = doctor.subscriptionStatus || 'Waived';
  const subscriptionPlan = doctor.subscriptionPlan || 'Free Trial';
  const subscriptionExpiryDate = doctor.subscriptionExpiryDate;
  
  const getRemainingDays = (expiryDate) => {
    if (!expiryDate) return null;
    const diff = new Date(expiryDate).getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 3600 * 24));
    return days > 0 ? days : 0;
  };
  const remainingDays = getRemainingDays(subscriptionExpiryDate);

  const handleToggleAutoPay = async (e) => {
    const newValue = e.target.checked;
    setAutoPay(newValue); // Optimistic UI
    
    try {
      await toggleAutoPay({ autoPayEnabled: newValue }).unwrap();
      toast.success(newValue ? 'AutoPay has been enabled' : 'AutoPay has been disabled');
      refetch();
    } catch (err) {
      setAutoPay(!newValue); // Revert on failure
      toast.error(err?.data?.message || 'Failed to update AutoPay preference');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-500 font-medium animate-pulse">Loading Subscription Data...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up pb-12">
      <div className="mb-8 border-b border-gray-200 pb-5">
        <h1 className="text-3xl font-bold text-gray-900">Subscription & Billing</h1>
        <p className="text-gray-500 mt-2">Manage your platform subscription plan and AutoPay preferences.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-8">
        <div className="p-6 sm:p-8 bg-blue-50/30 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Current Plan: {subscriptionPlan}</h2>
            <div className="flex items-center gap-3 mt-2">
              <span className={`px-3 py-1 inline-flex text-sm font-semibold rounded-full 
                ${subscriptionStatus === 'Active' ? 'bg-green-100 text-green-800' : 
                  subscriptionStatus === 'Waived' ? 'bg-blue-100 text-blue-800' : 
                  subscriptionStatus === 'Suspended' ? 'bg-red-100 text-red-800' : 
                  'bg-gray-100 text-gray-800'}`}
              >
                {subscriptionStatus}
              </span>
              {subscriptionExpiryDate && (
                <span className="text-gray-600 font-medium text-sm">
                  Expires: {new Date(subscriptionExpiryDate).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
          
          {remainingDays !== null && (
            <div className="mt-4 sm:mt-0 text-center bg-white px-6 py-4 rounded-xl shadow-sm border border-gray-100">
              <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Remaining Time</p>
              <p className={`text-3xl font-bold ${remainingDays <= 7 ? 'text-red-600' : 'text-green-600'}`}>
                {remainingDays} <span className="text-lg font-medium text-gray-500">days</span>
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 sm:p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">Billing Settings</h3>
          
          <div className="flex items-start">
            <div className="flex items-center h-6">
              <input
                id="autopay"
                type="checkbox"
                checked={autoPay}
                onChange={handleToggleAutoPay}
                disabled={isToggling}
                className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
              />
            </div>
            <div className="ml-3">
              <label htmlFor="autopay" className="font-bold text-gray-900 text-lg cursor-pointer">
                Enable AutoPay for Subscriptions
              </label>
              <p className="text-gray-500 text-sm mt-1">
                When enabled, your stored payment method will be charged automatically at the end of your billing cycle. 
                This ensures uninterrupted access to your Doctor Dashboard and patient bookings.
              </p>
            </div>
          </div>

          <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-sm text-gray-600 font-medium">
              <span className="font-bold text-gray-800">Note:</span> Razorpay subscription deduction logic is currently being configured by the administration. This preference will be applied when the automated billing module goes live.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorSubscription;
