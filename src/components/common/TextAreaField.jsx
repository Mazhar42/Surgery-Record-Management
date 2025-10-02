import React from 'react';

const TextAreaField = ({ id, label, value, onChange, placeholder, required = false, helperText, rows = 4 }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <textarea
      id={id}
      name={id}
      rows={rows}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="w-full pl-4 pr-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
    ></textarea>
    {helperText && <p className="mt-2 text-sm text-gray-500">{helperText}</p>}
  </div>
);

export default TextAreaField;
