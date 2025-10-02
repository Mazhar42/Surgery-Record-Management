import React from 'react';
import { ArrowLeft } from 'lucide-react';
import DetailItem from '../components/common/DetailItem';

const ImageSection = ({ title, images }) => {
  if (!images || images.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 md:p-8 mb-8">
      <h3 className="text-xl font-semibold text-gray-800 border-b pb-3 mb-6">{title} ({images.length})</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {images.map((url, index) => (
          <a key={index} href={url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-lg shadow-md hover:shadow-xl transition duration-300">
            <img 
              src={url} 
              alt={`${title} ${index + 1}`} 
              className="w-full h-32 object-cover"
              onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/150x150/f0f0f0/999999?text=Image+Error"; }}
            />
          </a>
        ))}
      </div>
      <p className='text-xs text-gray-500 dark:text-gray-400 mt-4'>Note: Images were resized and compressed during upload to save storage costs.</p>
    </div>
  );
};

const RecordDetails = ({ records, selectedRecordId, onBackToRecords }) => {
    const record = records.find(r => r.id === selectedRecordId);

    if (!record) {
        return (
            <div className="p-10 text-center text-gray-500">
                <h2 className="text-2xl font-bold text-red-500 mb-4">Record Not Found</h2>
                <button
                    onClick={onBackToRecords}
                    className="mt-4 px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition flex items-center mx-auto"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Records
                </button>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-10 bg-gray-50 min-h-screen">
            <button
                onClick={onBackToRecords}
                className="mb-6 px-4 py-2 bg-transparent text-blue-600 border border-blue-200 font-semibold rounded-lg hover:bg-blue-50 transition flex items-center"
            >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Records
            </button>
            
            <h2 className="text-3xl font-bold text-gray-800 mb-2 truncate">Record: {record.patientName}</h2>
            <p className="text-gray-500 mb-8">Surgery: {record.operationName} on {record.surgeryDate}</p>

            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 md:p-8 mb-8">
                <h3 className="text-xl font-semibold text-gray-800 border-b pb-3 mb-6">Patient & Surgery Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <DetailItem label="Patient Age" value={record.age} />
                    <DetailItem label="Contact" value={record.contact} />
                    <DetailItem label="Primary Surgeon" value={record.primarySurgeon} />
                    <DetailItem label="Anesthesia Type" value={record.anesthesiaType} />
                    <DetailItem label="Facility Name" value={record.facilityName} />
                    <DetailItem label="Duration (min)" value={record.duration} />
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 md:p-8 mb-8">
                <h3 className="text-xl font-semibold text-gray-800 border-b pb-3 mb-6">Clinical Notes</h3>
                <div className="space-y-6">
                    <DetailItem label="Diagnosis" value={record.diagnosis} />
                    <DetailItem label="Pre Operative Notes" value={record.preOpNotes} isNote />
                    <DetailItem label="Per operative findings/Procedure" value={record.perOpFindings} isNote />
                    <DetailItem label="Post Operative Notes" value={record.postOpNotes} isNote />
                    <DetailItem label="Follow-up Notes" value={record.followUpNotes} isNote />
                </div>
            </div>

            <ImageSection title="Pre Operative Images" images={record.preOpsImages} />
            <ImageSection title="Post Operative Images" images={record.postOpsImages} />
            {record.followUpImages?.map((followUp, index) => (
              <ImageSection key={index} title={`Follow-up #${followUp.followUpNumber}`} images={followUp.urls} />
            ))}
        </div>
    );
};

export default RecordDetails;