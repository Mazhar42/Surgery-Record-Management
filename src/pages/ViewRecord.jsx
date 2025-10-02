import React, { useState, useMemo } from 'react';
import { Loader2, Search, Calendar } from 'lucide-react';
import DatePicker from 'react-datepicker';
import RecordRow from '../components/records/RecordRow';
import InputField from '../components/common/InputField';
import SelectField from '../components/common/SelectField';

const ViewRecord = ({ records, loading, onSelectRecord, onEditRecord, onDeleteRecord }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [searchDate, setSearchDate] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [sortOrder, setSortOrder] = useState('surgeryDate-desc');
    const itemsPerPage = 10;

    const sortedAndFilteredRecords = useMemo(() => {
        const filtered = records.filter(record => {
            const patientName = (record.patientName || '').toLowerCase();
            const operationName = (record.operationName || '').toLowerCase();
            const diagnosis = (record.diagnosis || '').toLowerCase();
            const recordDate = record.surgeryDate ? new Date(record.surgeryDate) : null;

            const searchTermMatch =
                patientName.includes(searchTerm.toLowerCase()) ||
                operationName.includes(searchTerm.toLowerCase()) ||
                diagnosis.includes(searchTerm.toLowerCase());

            const dateMatch = searchDate
                ? recordDate && recordDate.toDateString() === searchDate.toDateString()
                : true;

            return searchTermMatch && dateMatch;
        });

        const [sortField, sortDirection] = sortOrder.split('-');

        return filtered.sort((a, b) => {
            const fieldA = a[sortField];
            const fieldB = b[sortField];

            let comparison = 0;
            if (sortField === 'surgeryDate') {
                comparison = new Date(fieldA) - new Date(fieldB);
            } else {
                comparison = (fieldA || '').localeCompare(fieldB || '', undefined, { numeric: true });
            }

            return sortDirection === 'desc' ? -comparison : comparison;
        });
    }, [records, searchTerm, searchDate, sortOrder]);

    const totalPages = Math.ceil(sortedAndFilteredRecords.length / itemsPerPage);
    const paginatedRecords = sortedAndFilteredRecords.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const handlePreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    if (loading) {
        return (
            <div className="p-10 text-center text-gray-500">
                <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-blue-500" />
                Loading surgery records...
            </div>
        );
    }

    if (records.length === 0 && !loading) {
        return (
            <div className="p-4 md:p-10 text-center text-gray-500">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">View Records</h2>
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                    <p className="text-gray-600 font-semibold">You currently have no surgery records saved.</p>
                    <p className="mt-2 text-sm">Use the "Create Record" tab to begin adding new entries.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-10">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">View Records</h2>

            {/* Search and Filter Section */}
            <div className="mb-6 md:flex md:items-center md:justify-between">
                <div className="relative md:w-2/3 lg:w-1/2">
                    <InputField
                        id="search-records"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by Patient Name, Operation Name, or Diagnosis..."
                        Icon={Search}
                        containerClassName="w-full"
                    />
                </div>
                <div className="relative mt-4 md:mt-0 md:w-1/3 lg:w-auto">
                    <div className="relative">
                        <DatePicker
                            selected={searchDate}
                            onChange={(date) => setSearchDate(date)}
                            dateFormat="MM/dd/yyyy"
                            placeholderText="Filter by surgery date"
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            isClearable
                        />
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    </div>
                </div>
                <div className="relative mt-4 md:mt-0 md:w-1/3 lg:w-auto">
                    <SelectField
                        id="sort-records"
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                        options={[
                            { value: 'surgeryDate-desc', label: 'Sort by Surgery Date (Newest)' },
                            { value: 'surgeryDate-asc', label: 'Sort by Surgery Date (Oldest)' },
                            { value: 'patientName-asc', label: 'Sort by Patient Name (A-Z)' },
                            { value: 'patientName-desc', label: 'Sort by Patient Name (Z-A)' },
                            { value: 'operationName-asc', label: 'Sort by Operation (A-Z)' },
                            { value: 'operationName-desc', label: 'Sort by Operation (Z-A)' },
                            { value: 'diagnosis-asc', label: 'Sort by Diagnosis (A-Z)' },
                            { value: 'diagnosis-desc', label: 'Sort by Diagnosis (Z-A)' },
                        ]}
                        containerClassName="w-full"
                    />
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                {/* Table Header */}
                <div className="p-4 bg-gray-100 border-b border-gray-200 font-semibold text-sm text-gray-600 md:grid md:grid-cols-7 md:gap-4 hidden md:flex">
                    <div className="md:col-span-2">Patient Name (Age)</div>
                    <div className="md:col-span-2">Diagnosis</div>
                    <div className="md:col-span-1">Operation Name</div>
                    <div className="md:col-span-1">Surgery Date</div>
                    <div className="md:col-span-1 text-center">Actions</div>
                </div>

                {/* Record List */}
                {paginatedRecords.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                        {paginatedRecords.map((record) => (
                            <RecordRow key={record.id} record={record} onSelectRecord={onSelectRecord} onEditRecord={onEditRecord} onDeleteRecord={onDeleteRecord} />
                        ))}
                    </div>
                ) : (
                    <div className="p-10 text-center text-gray-500">
                        <p>No records found matching your search criteria.</p>
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="p-4 bg-gray-50 border-t flex items-center justify-between">
                        <button
                            onClick={handlePreviousPage}
                            disabled={currentPage === 1}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>
                        <div className="text-sm text-gray-600">
                            Page {currentPage} of {totalPages}
                        </div>
                        <button
                            onClick={handleNextPage}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ViewRecord;
