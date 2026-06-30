import React from 'react';
import { Link } from 'react-router-dom';
import { FaInstagram, FaXTwitter, FaLinkedin } from 'react-icons/fa6';

const Footer = () => {
  return (
    <footer className="bg-gray-50 pt-16 pb-8 border-t border-gray-200 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-2">
            <Link to="/" className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-lg leading-none">
                +
              </div>
              HealthCare<span className="text-blue-600">.</span>
            </Link>
            <p className="text-[15px] text-gray-500 max-w-sm leading-relaxed">
              Providing accessible, reliable, and transparent healthcare appointments for everyone. 
              Your journey to better health, simplified.
            </p>
            <div className="flex gap-4 mt-6">
              <a href="https://www.instagram.com/garudai_systems/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-pink-600 transition-colors" aria-label="Instagram">
                <FaInstagram size={24} />
              </a>
              <a href="https://x.com/garudaisystems" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-black transition-colors" aria-label="X (Twitter)">
                <FaXTwitter size={24} />
              </a>
              <a href="https://www.linkedin.com/company/garudaisystems" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-700 transition-colors" aria-label="LinkedIn">
                <FaLinkedin size={24} />
              </a>
            </div>
          </div>
          <div>
            <h4 className="text-[15px] font-bold text-gray-900 mb-6 uppercase tracking-wider">Platform</h4>
            <ul className="space-y-4">
              <li><Link to="/" className="text-[15px] text-gray-500 hover:text-blue-600 transition-colors">Home</Link></li>
              <li><Link to="/doctors" className="text-[15px] text-gray-500 hover:text-blue-600 transition-colors">Find a Doctor</Link></li>
              <li><Link to="/login" className="text-[15px] text-gray-500 hover:text-blue-600 transition-colors">Member Portal</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-[15px] font-bold text-gray-900 mb-6 uppercase tracking-wider">Contact</h4>
            <ul className="space-y-4 text-[15px] text-gray-500">
              <li>Emergency: <span className="font-semibold text-gray-700">+91 63599 47604</span></li>
              <li>Support: <a href="http://www.garudaisystems.online" target="_blank" rel="noopener noreferrer" className="font-semibold text-gray-700 hover:text-blue-600 transition-colors">www.garudaisystems.online</a></li>
              <li>Email: <a href="mailto:garudaisystems@gmail.com" className="font-semibold text-gray-700 hover:text-blue-600 transition-colors">garudaisystems@gmail.com</a></li>
            </ul>
          </div>
        </div>
        <div className="pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col items-center md:items-start gap-1">
            <p className="text-sm text-gray-400">
              &copy; {new Date().getFullYear()} HealthCare. All rights reserved.
            </p>
            <p className="text-sm font-medium text-gray-500">
              Made with <span className="text-red-500">❤️</span> by Garud AI
            </p>
          </div>
          <div className="flex gap-6">
            <Link to="#" className="text-sm text-gray-400 hover:text-gray-600">Privacy Policy</Link>
            <Link to="#" className="text-sm text-gray-400 hover:text-gray-600">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
