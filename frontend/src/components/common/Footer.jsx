import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white pt-12 pb-8 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-2xl font-bold mb-4">HealthCare+</h3>
            <p className="text-lg text-gray-400">
              Providing accessible and reliable healthcare appointments for everyone.
            </p>
          </div>
          <div>
            <h4 className="text-xl font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="text-lg text-gray-400 hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/doctors" className="text-lg text-gray-400 hover:text-white transition-colors">Find a Doctor</Link></li>
              <li><Link to="/login" className="text-lg text-gray-400 hover:text-white transition-colors">Patient Portal</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xl font-bold mb-4">Contact</h4>
            <ul className="space-y-2 text-lg text-gray-400">
              <li>Emergency: 911</li>
              <li>Support: 1-800-HEALTH</li>
              <li>Email: care@healthcareplus.com</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-gray-800 text-center text-gray-400 text-lg">
          <p>&copy; {new Date().getFullYear()} HealthCare+. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
