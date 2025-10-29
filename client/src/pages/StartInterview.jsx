import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

// The StartInterview component with a new, fresh styling
const StartInterview = () => {
  const navigate = useNavigate();
  const [branch, setBranch] = useState("");
  const [subject, setSubject] = useState("");
  const [count, setCount] = useState(5);

  // A hardcoded object for available branches and subjects
  const branches = {
    CSE: ["dsa", "os", "dbms", "oops", "cn"],
    ECE: ["digital electronics", "signals", "vlsi"],
    Mech: ["thermodynamics", "fluid mechanics", "machine design"],
  };

  // State for showing a custom error modal instead of an alert
  const [showErrorModal, setShowErrorModal] = useState(false);

  // Handle the start button click
  const handleStart = () => {
    if (!branch || !subject || count < 1) {
      // Show the custom modal instead of a browser alert
      setShowErrorModal(true);
      return;
    }
    // Navigate to the interview page with the selected options
    navigate("/interview", { state: { branch, subject, count } });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-200 via-pink-100 to-rose-200 flex items-center justify-center px-4 font-sans">
      <div className="bg-white shadow-2xl rounded-3xl p-8 sm:p-12 w-full max-w-lg border-2 border-pink-300 relative overflow-hidden">
        {/* Subtle decorative elements for a unique design */}
        <div className="absolute top-0 left-0 w-32 h-32 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 transform -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-40 h-40 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 transform translate-x-1/2 translate-y-1/2"></div>
        
        <h2 className="text-4xl font-extrabold text-indigo-800 mb-8 text-center tracking-wide">
          🎯 Start Your Interview
        </h2>

        {/* Branch Selection */}
        <div className="mb-6">
          <label className="block text-lg font-semibold text-gray-800 mb-2">Branch</label>
          <div className="relative">
            <select
              className="w-full p-4 bg-white border-2 border-indigo-300 rounded-xl shadow-inner focus:outline-none focus:ring-4 focus:ring-pink-300 transition duration-300 pr-10 text-lg"
              value={branch}
              onChange={(e) => {
                setBranch(e.target.value);
                setSubject("");
              }}
            >
              <option value="">-- Select Branch --</option>
              {Object.keys(branches).map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-700">
              <svg className="fill-current h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l-.707.707L15 19.364l6.707-6.707-.707-.707L15 17.95l-5.707-5.707z"/></svg>
            </div>
          </div>
        </div>

        {/* Subject Selection */}
        <div className="mb-6">
          <label className="block text-lg font-semibold text-gray-800 mb-2">Subject</label>
          <div className="relative">
            <select
              className="w-full p-4 bg-white border-2 border-indigo-300 rounded-xl shadow-inner focus:outline-none focus:ring-4 focus:ring-pink-300 transition duration-300 pr-10 text-lg disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={!branch}
            >
              <option value="">-- Select Subject --</option>
              {branch && branches[branch].map((s) => (
                <option key={s} value={s}>{s.toUpperCase()}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-700">
              <svg className="fill-current h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l-.707.707L15 19.364l6.707-6.707-.707-.707L15 17.95l-5.707-5.707z"/></svg>
            </div>
          </div>
        </div>

        {/* Number of Questions Input */}
        <div className="mb-8">
          <label className="block text-lg font-semibold text-gray-800 mb-2">Number of Questions</label>
          <input
            type="number"
            min="1"
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full p-4 border-2 border-indigo-300 rounded-xl shadow-inner focus:outline-none focus:ring-4 focus:ring-pink-300 transition duration-300 text-lg"
          />
        </div>

        {/* Start Button */}
        <button
          onClick={handleStart}
          className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full font-bold text-lg hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus:ring-4 focus:ring-indigo-300"
        >
          🚀 Start Interview
        </button>
      </div>

      {/* Custom Error Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-8 max-w-sm w-full text-center shadow-lg border border-red-300">
            <h3 className="text-2xl font-bold text-red-600 mb-4">Invalid Selection</h3>
            <p className="text-gray-700 mb-6">Please make sure to select a valid branch, subject, and question count.</p>
            <button
              onClick={() => setShowErrorModal(false)}
              className="px-6 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-full transition-colors duration-200"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StartInterview;
