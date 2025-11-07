import React from "react";

const ErrorToast = ({ error, setError }) => (
  <div className="fixed top-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50">
    <div className="flex items-center justify-between">
      <span className="font-medium">Error: {error}</span>
      <button onClick={() => setError(null)} className="ml-4 font-bold">
        ×
      </button>
    </div>
  </div>
);

export default ErrorToast;
