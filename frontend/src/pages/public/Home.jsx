import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';

const Home = () => {
  const handleSearch = (term) => {
    // In future phases, this will route to /doctors?search=term
    console.log("Searching for:", term);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="w-full py-16 md:py-24 bg-white relative overflow-hidden rounded-2xl shadow-sm border border-gray-100 mb-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-12">
          
          {/* Text Content */}
          <div className="flex-1 text-center lg:text-left z-10">
            <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight mb-6">
              Your Journey to <br />
              <span className="text-blue-600">Better Health</span> Starts Here.
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-2xl mx-auto lg:mx-0">
              Transform your lifestyle with expert care. Book appointments with top-rated doctors instantly and take control of your well-being.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12">
              <Link to="/doctors">
                <Button variant="primary" className="w-full sm:w-auto text-xl px-8 py-4">Find a Doctor</Button>
              </Link>
              <Link to="/register">
                <Button variant="secondary" className="w-full sm:w-auto text-xl px-8 py-4">Join as Patient</Button>
              </Link>
            </div>

            {/* Embedded Search */}
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-inner">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 text-left">Quick Search</h3>
              <SearchBar onSearch={handleSearch} placeholder="Search doctors, clinics, or specializations..." />
            </div>
          </div>

          {/* Image Content (Transformation Concept) */}
          <div className="flex-1 relative w-full flex justify-center lg:justify-end">
            <div className="relative w-full max-w-lg aspect-square md:aspect-[4/3] lg:aspect-square bg-blue-50 rounded-3xl overflow-hidden shadow-xl border-4 border-white">
              {/* Note: The generated image will be placed here in the actual implementation once generated and moved to assets */}
              <img 
                src="/artifacts/male_health_transformation.webp" 
                alt="Health Transformation - From Low Energy to Active Lifestyle" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=1000"; // Fallback realistic healthcare image
                }}
              />
              {/* Floating UI Elements simulating AI/Healthcare tracking */}
              <div className="absolute top-8 left-8 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-md border border-gray-100 hidden md:block">
                <p className="text-sm font-bold text-gray-800">Energy Level</p>
                <p className="text-red-500 font-bold text-lg">Low (Fatigue)</p>
              </div>
              <div className="absolute bottom-12 right-8 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-md border border-gray-100 hidden md:block">
                <p className="text-sm font-bold text-gray-800">Health Status</p>
                <p className="text-green-600 font-bold text-lg">Optimal & Active</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Information / Features Section */}
      <section className="py-16">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">How HealthCare+ Works</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">A seamless experience designed for patients of all ages. Simple, secure, and reliable.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: '1. Search', desc: 'Find doctors by specialty, location, or availability using our easy search tool.' },
            { title: '2. Choose', desc: 'Review verified doctor profiles, qualifications, and consultation fees.' },
            { title: '3. Book', desc: 'Secure your appointment instantly with a few clicks. No waiting in lines.' }
          ].map((feature, idx) => (
            <div key={idx} className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                {idx + 1}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-lg text-gray-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
