import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useRegisterMutation } from '../../features/auth/authApi';
import { setCredentials } from '../../features/auth/authSlice';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    role: 'patient'
  });
  const [errorMsg, setErrorMsg] = useState('');

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [register, { isLoading }] = useRegisterMutation();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }

    try {
      const response = await register({
        fullName: formData.fullName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        password: formData.password,
        role: formData.role
      }).unwrap();

      dispatch(setCredentials({ user: response.data.user, token: response.data.token }));
      
      const role = response.data.user.role;
      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else if (role === 'doctor') {
        navigate('/doctor/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setErrorMsg(err.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="w-[92%] sm:w-full max-w-md mx-auto mt-10 mb-10 bg-white p-6 sm:p-8 rounded-xl shadow-md border border-gray-100">
      <h2 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">Create an Account</h2>
      
      {errorMsg && (
        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
          <p className="font-medium">{errorMsg}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <Input
          id="fullName"
          name="fullName"
          label="Full Name"
          value={formData.fullName}
          onChange={handleChange}
          placeholder="John Doe"
          required
        />
        <Input
          id="email"
          name="email"
          label="Email Address"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="john@example.com"
          required
        />
        <Input
          id="phoneNumber"
          name="phoneNumber"
          label="Phone Number"
          type="tel"
          value={formData.phoneNumber}
          onChange={handleChange}
          placeholder="+1234567890"
          required
        />
        
        <div className="flex flex-col mb-6">
          <label className="mb-3 text-lg font-medium text-gray-900">
            I am a:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'patient' })}
              className={`p-4 border-2 rounded-xl text-left transition-all ${
                formData.role === 'patient' 
                  ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-600 ring-opacity-20' 
                  : 'border-gray-200 bg-white hover:border-blue-300'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl">👤</span>
                <span className="text-lg font-bold text-gray-900">Patient</span>
              </div>
              <p className="text-sm text-gray-600">Book appointments and consult doctors</p>
            </button>
            
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'doctor' })}
              className={`p-4 border-2 rounded-xl text-left transition-all ${
                formData.role === 'doctor' 
                  ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-600 ring-opacity-20' 
                  : 'border-gray-200 bg-white hover:border-blue-300'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl">🩺</span>
                <span className="text-lg font-bold text-gray-900">Doctor</span>
              </div>
              <p className="text-sm text-gray-600">Manage profile and appointments</p>
            </button>
          </div>
        </div>

        <Input
          id="password"
          name="password"
          label="Password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Min 6 characters"
          required
          minLength={6}
        />
        <Input
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm Password"
          type="password"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Confirm your password"
          required
          minLength={6}
        />
        
        <div className="mt-6">
          <Button type="submit" fullWidth disabled={isLoading}>
            {isLoading ? 'Registering...' : 'Sign Up'}
          </Button>
        </div>
      </form>
      
      <p className="mt-6 text-center text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="text-blue-600 font-bold hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
};

export default Register;
