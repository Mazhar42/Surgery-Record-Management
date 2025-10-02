import React, { useState, useEffect } from 'react';
import { Loader2, X, Check, ArrowLeft } from 'lucide-react';
import InputField from '../components/common/InputField';
import TextAreaField from '../components/common/TextAreaField';
import SelectField from '../components/common/SelectField';
import { compressImageAndUpload } from '../utils/imageCompressor';
import { db, storage, firebaseConfig } from '../api/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';

const FormSection = ({ title, children }) => (
  <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg mb-8 border border-gray-100">
    <h3 className="text-xl font-semibold text-gray-800 border-b pb-3 mb-6">{title}</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
      {children}
    </div>
  </div>
);

const EditRecord = ({ userId, record, onBack }) => {
  const [formData, setFormData] = useState(record);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (record) {
      const { managementPlan = '', department, roomNumber, ...rest } = record;
      setFormData({ ...rest, perOpFindings: managementPlan });
    }
  }, [record]);

  const anesthesiaOptions = [
    { value: 'General Anesthesia', label: 'General Anesthesia' },
    { value: 'Regional Anesthesia (Spinal/Epidural)', label: 'Regional Anesthesia (Spinal/Epidural)' },
    { value: 'Local Anesthesia', label: 'Local Anesthesia' },
    { value: 'Sedation', label: 'Sedation' },
    { value: 'Nerve Block', label: 'Nerve Block' },
  ];

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData(prev => ({ ...prev, [name]: Array.from(files) }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!db || !userId || !storage) {
      setMessage({ type: 'error', text: 'Application is still loading or resources are missing. Please wait.' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);
    setUploadProgress(0);

    try {
      const uploadImages = async (files, type) => {
        if (!files || files.length === 0) return [];
        const newFiles = files.filter(file => file instanceof File);
        const existingUrls = files.filter(file => typeof file === 'string');

        if (newFiles.length === 0) return existingUrls;

        const uploadPromises = newFiles.map((file) => 
          compressImageAndUpload(storage, file, userId, record.id, type)
        );
        const newUrls = await Promise.all(uploadPromises);
        return [...existingUrls, ...newUrls];
      };

      const [preOpsImageUrls, postOpsImageUrls] = await Promise.all([
        uploadImages(formData.preOpsImages, 'pre-ops'),
        uploadImages(formData.postOpsImages, 'post-ops'),
      ]);

      const followUpImagePromises = formData.followUpImages?.map(async (followUp) => {
        const newUrls = await uploadImages(followUp.files, `follow-up-${followUp.followUpNumber}`);
        return { ...followUp, urls: [...(followUp.urls || []), ...newUrls], files: [] };
      });

      const followUpImageData = followUpImagePromises ? await Promise.all(followUpImagePromises) : [];

      const dataToSave = {
        ...formData,
        preOpsImages: preOpsImageUrls,
        postOpsImages: postOpsImageUrls,
        followUpImages: followUpImageData,
        updatedAt: serverTimestamp(),
      };

      const recordRef = doc(db, `artifacts/${firebaseConfig.projectId}/users/${userId}/surgery_records`, record.id);
      await updateDoc(recordRef, dataToSave);

      setMessage({ type: 'success', text: 'Surgery Record updated successfully!' });
    } catch (error) {
      console.error("Error updating record: ", error);
      setMessage({ type: 'error', text: `Failed to update record. Error: ${error.message}` });
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
        <button
            onClick={onBack}
            className="mb-6 px-4 py-2 bg-transparent text-blue-600 border border-blue-200 font-semibold rounded-lg hover:bg-blue-50 transition flex items-center"
        >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Records
        </button>
      <h2 className="text-3xl font-bold text-gray-800 mb-6 md:mb-8">Edit Surgery Record</h2>
      <p className="text-gray-500 mb-8">Update the details for this surgery record.</p>

      {message && (
        <div className={`p-4 mb-4 rounded-lg flex items-center shadow-md ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message.type === 'success' ? <Check className="w-5 h-5 mr-3" /> : <X className="w-5 h-5 mr-3" />}
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <FormSection title="Patient Information">
          <InputField label="Patient Name" id="patientName" required value={formData.patientName} onChange={handleChange} />
          <InputField label="Co morbidities" id="coMorbidities" value={formData.coMorbidities} onChange={handleChange} />
          <InputField label="Age" id="age" type="number" required value={formData.age} onChange={handleChange} />
          <InputField label="Contact" id="contact" required value={formData.contact} onChange={handleChange} />
          <div className="md:col-span-2">
            <TextAreaField label="Address" id="address" rows={3} value={formData.address} onChange={handleChange} />
          </div>
        </FormSection>

        <FormSection title="Surgery Details">
          <InputField label="Diagnosis" id="diagnosis" required value={formData.diagnosis} onChange={handleChange} />
          <InputField label="Operation Name" id="operationName" required value={formData.operationName} onChange={handleChange} />
          <InputField label="Surgery Date" id="surgeryDate" type="date" required value={formData.surgeryDate} onChange={handleChange} />
          <InputField label="Surgery Time" id="surgeryTime" type="time" required value={formData.surgeryTime} onChange={handleChange} />
          <InputField label="Duration (minutes)" id="duration" type="number" required value={formData.duration} onChange={handleChange} />
        </FormSection>

        <FormSection title="Medical Team">
          <InputField label="Primary Surgeon" id="primarySurgeon" required value={formData.primarySurgeon} onChange={handleChange} />
          <InputField label="Assistant Surgeons" id="assistantSurgeons" value={formData.assistantSurgeons} onChange={handleChange} />
          <InputField label="Anesthesiologist" id="anesthesiologist" value={formData.anesthesiologist} onChange={handleChange} />
        </FormSection>

        <FormSection title="Hospital Information">
          <InputField label="Facility Name" id="facilityName" required value={formData.facilityName} onChange={handleChange} />
        </FormSection>

        <FormSection title="Anesthesia Information">
          <SelectField
            label="Anesthesia Type"
            id="anesthesiaType"
            required
            options={anesthesiaOptions}
            value={formData.anesthesiaType}
            onChange={handleChange}
          />
          <div className="md:col-span-2">
            <TextAreaField label="Anesthesia Details" id="anesthesiaDetails" rows={3} value={formData.anesthesiaDetails} onChange={handleChange} />
          </div>
        </FormSection>

        <FormSection title="Clinical Notes">
          <div className="md:col-span-2">
            <TextAreaField label="Pre Operative Notes" id="preOpNotes" rows={4} value={formData.preOpNotes} onChange={handleChange} />
          </div>
          <div className="md:col-span-2">
            <TextAreaField label="Per operative findings/Procedure" id="perOpFindings" rows={4} value={formData.perOpFindings} onChange={handleChange} />
          </div>
          <div className="md:col-span-2">
            <TextAreaField label="Post Operative Notes" id="postOpNotes" rows={4} value={formData.postOpNotes} onChange={handleChange} />
          </div>
          <div className="md:col-span-2">
            <TextAreaField label="Follow-up Notes" id="followUpNotes" rows={4} value={formData.followUpNotes} onChange={handleChange} />
          </div>
        </FormSection>

        <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg mb-8 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-800 border-b pb-3 mb-6">Medical Images</h3>
          <div className="w-full mb-4">
            <label htmlFor="preOpsImages" className="text-sm font-medium text-gray-900 block mb-2">Pre Operative Images (JPG format)</label>
            <input type="file" id="preOpsImages" name="preOpsImages" accept=".jpg,.jpeg" multiple
              className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700"
              onChange={handleChange} />
            {formData.preOpsImages?.length > 0 && <p className="mt-2 text-sm text-gray-600">{formData.preOpsImages.length} file(s) selected.</p>}
          </div>
          <div className="w-full mb-4">
            <label htmlFor="postOpsImages" className="text-sm font-medium text-gray-900 block mb-2">Post Operative Images (JPG format)</label>
            <input type="file" id="postOpsImages" name="postOpsImages" accept=".jpg,.jpeg" multiple
              className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700"
              onChange={handleChange} />
            {formData.postOpsImages?.length > 0 && <p className="mt-2 text-sm text-gray-600">{formData.postOpsImages.length} file(s) selected.</p>}
          </div>
          <div className="w-full">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Follow-up Images</h4>
            {formData.followUpImages?.map((followUp, index) => (
              <div key={index} className="mb-4 border-b pb-4">
                <InputField
                  label={`Follow-up #${index + 1} Number`}
                  type="number"
                  value={followUp.followUpNumber}
                  onChange={(e) => {
                    const newFollowUpImages = [...formData.followUpImages];
                    newFollowUpImages[index].followUpNumber = e.target.value;
                    setFormData({ ...formData, followUpImages: newFollowUpImages });
                  }}
                />
                <input
                  type="file"
                  accept=".jpg,.jpeg"
                  multiple
                  onChange={(e) => {
                    const newFollowUpImages = [...formData.followUpImages];
                    newFollowUpImages[index].files = Array.from(e.target.files);
                    setFormData({ ...formData, followUpImages: newFollowUpImages });
                  }}
                  className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 mt-2"
                />
                <div className="flex flex-wrap mt-2">
                  {followUp.urls?.map((url, i) => (
                    <img key={i} src={url} alt={`Follow-up ${index + 1} image ${i + 1}`} className="w-20 h-20 object-cover rounded-md mr-2 mb-2" />
                  ))}
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setFormData({ ...formData, followUpImages: [...(formData.followUpImages || []), { followUpNumber: (formData.followUpImages?.length || 0) + 1, files: [], urls: [] }] })}
              className="px-4 py-2 bg-blue-500 text-white rounded-md"
            >
              Add Follow-up
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full md:w-auto px-8 py-3 bg-yellow-500 text-white font-semibold rounded-xl shadow-lg hover:bg-yellow-600 transition duration-150 flex items-center justify-center disabled:bg-yellow-400 disabled:dark:bg-yellow-800"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="flex items-center">
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              {uploadProgress > 0 && uploadProgress < 100 ? `Uploading (${Math.floor(uploadProgress)}%)` : 'Updating Record...'}
            </span>
          ) : (
            <>Update Surgery Record</>
          )}
        </button>
      </form>
    </div>
  );
};

export default EditRecord;