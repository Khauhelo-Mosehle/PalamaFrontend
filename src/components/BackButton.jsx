import React from "react";
import { useNavigate } from "react-router-dom";

function BackButton({ to, children = "← Back" }) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (to) {
      navigate(to);
    } else {
      navigate(-1);
    }
  };

  return (
    <button
      onClick={handleBack}
      className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
    >
      {children}
    </button>
  );
}

export default BackButton;