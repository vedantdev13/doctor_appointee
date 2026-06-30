import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';

const Home = () => {
  const navigate = useNavigate();

  const handleSearch = (term) => {
    if (term.trim()) {
      navigate(`/doctors?search=${encodeURIComponent(term.trim())}`);
    }
  };

  return (
    <div className="flex flex-col w-full font-sans bg-white">
      {/* Hero Section */}
      <section className="w-full min-h-[80vh] flex items-center justify-center pt-20 pb-16 md:pt-32 md:pb-24 bg-gradient-to-b from-blue-100 to-blue-50 relative overflow-hidden">
        {/* Decorative subtle blue background elements */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 pointer-events-none transform -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 pointer-events-none transform translate-y-1/2"></div>
        
        <div className="max-w-5xl mx-auto px-6 lg:px-8 text-center relative z-10 w-full">
          
          <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-[5.5rem] font-extrabold text-gray-900 tracking-tight leading-[1.1] mb-8">
            Connecting Patients <br className="hidden md:block" />
            <span className="text-blue-700">and Doctors.</span> Seamlessly.
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-700 mb-12 max-w-3xl mx-auto leading-relaxed">
            A new standard in healthcare. Find trusted doctors, book appointments instantly, 
            and manage your health journey with complete transparency and ease.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-5 justify-center mb-16">
            <Link to="/doctors">
              <Button variant="primary" className="w-full sm:w-auto text-lg px-10 py-4 rounded-full font-bold shadow-xl hover:shadow-blue-500/40 hover:-translate-y-1 transition-all duration-300 bg-blue-600 text-white">
                Find a Doctor
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="secondary" className="w-full sm:w-auto text-lg px-10 py-4 rounded-full font-bold border-2 border-blue-200 bg-white text-blue-900 hover:bg-blue-50 hover:border-blue-300 transition-all duration-300 shadow-md">
                Join as Patient
              </Button>
            </Link>
          </div>

          {/* Quick Search */}
          <div className="max-w-2xl mx-auto bg-white p-3 rounded-full border border-blue-100 shadow-xl shadow-blue-900/5">
            <SearchBar onSearch={handleSearch} placeholder="Search doctors, clinics, or specializations..." />
          </div>
          
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight">Simple. Secure. Reliable.</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to manage your health, right at your fingertips.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { 
                title: 'Search Doctors', 
                desc: 'Browse our extensive network of verified healthcare professionals by specialty, location, or availability.',
                icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
              },
              { 
                title: 'Review Profiles', 
                desc: 'Read authentic patient reviews, check qualifications, and compare consultation fees transparently.',
                icon: 'M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z'
              },
              { 
                title: 'Book Instantly', 
                desc: 'Choose a time slot that works for you and secure your appointment with just a few clicks.',
                icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
              }
            ].map((feature, idx) => (
              <div key={idx} className="bg-white p-10 rounded-2xl shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-16 h-16 bg-blue-50 rounded-xl flex items-center justify-center mb-6 border border-blue-100">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed text-lg">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="w-full py-24 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">Ready to prioritize your health?</h2>
          <p className="text-gray-600 text-xl mb-12 max-w-2xl mx-auto">
            Join thousands of patients who have already transformed their healthcare experience with our platform.
          </p>
          <Link to="/register">
            <Button className="bg-blue-600 text-white hover:bg-blue-700 text-lg px-12 py-5 rounded-full font-bold shadow-lg hover:shadow-blue-500/30 hover:-translate-y-1 transition-all duration-300">
              Get Started Today
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;

