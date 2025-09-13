
import React from 'react';

interface TableHeader {
  key: string;
  label: string;
  isNumeric?: boolean;
}

interface TableProps<T> {
  headers: TableHeader[];
  data: T[];
  title?: string;
  className?: string;
}

const Table = <T extends Record<string, any>,>(
  { headers, data, title, className = '' }: TableProps<T>
): React.ReactNode => {
  return (
    <div className={`shadow border-b border-gray-200 sm:rounded-lg overflow-hidden bg-white ${className}`}>
      {title && <h3 className="text-lg leading-6 font-medium text-gray-900 p-4">{title}</h3>}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {headers.map((header) => (
                <th
                  key={header.key}
                  scope="col"
                  className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${header.isNumeric ? 'text-right' : ''}`}
                >
                  {header.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((row, rowIndex) => (
              <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50 hover:bg-gray-100'}>
                {headers.map((header) => (
                  <td
                    key={`${rowIndex}-${header.key}`}
                    className={`px-6 py-4 whitespace-nowrap text-sm text-gray-700 ${header.isNumeric ? 'text-right' : ''}`}
                  >
                    {typeof row[header.key] === 'number' ? (row[header.key] as number).toFixed(4) : row[header.key]}
                  </td>
                ))}
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan={headers.length} className="px-6 py-4 text-center text-sm text-gray-500">
                  No data available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Table;
    