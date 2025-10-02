import React, { useState, useEffect } from 'react';
import { db, authenticate, firebaseConfig, storage, auth } from './api/firebase';
import Header from './components/layout/Header';
import Dashboard from './pages/Dashboard';
import CreateRecord from './pages/CreateRecord';
import ViewRecord from './pages/ViewRecord';
import RecordDetails from './pages/RecordDetails';
import { collection, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import { Loader2 } from 'lucide-react';

import EditRecord from './pages/EditRecord';
import DeleteConfirmationModal from './components/common/DeleteConfirmationModal';
import Login from './pages/Login';

export default function App() {
  const [currentPage, setCurrentPage] = useState('Dashboard');
  const [user, setUser] = useState(null);
  const [records, setRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [recordToDelete, setRecordToDelete] = useState(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        const uid = await authenticate();
        setUser({
          uid,
          displayName: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
        });
      } else {
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!db || !user) return;

    setLoadingRecords(true);
    const recordsCollectionRef = collection(db, `artifacts/${firebaseConfig.projectId}/users/${user.uid}/surgery_records`);

    const unsubscribe = onSnapshot(recordsCollectionRef, (snapshot) => {
      const fetchedRecords = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate() : doc.data().createdAt,
      }));
      
      fetchedRecords.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      
      setRecords(fetchedRecords);
      setLoadingRecords(false);
      
      if (selectedRecordId && !fetchedRecords.find(r => r.id === selectedRecordId)) {
        setSelectedRecordId(null);
        setCurrentPage('View Record');
      }
      
    }, (error) => {
      console.error("Error fetching records: ", error);
      setLoadingRecords(false);
    });

    return () => unsubscribe();
  }, [db, user, selectedRecordId]);

  const handleSelectRecord = (id) => {
    setSelectedRecordId(id);
    setCurrentPage('Record Details');
  };

  const handleClearRecord = () => {
    setSelectedRecordId(null);
    setCurrentPage('View Record');
  };

  const handleEditRecord = (id) => {
    setEditingRecordId(id);
    setCurrentPage('Edit Record');
  };

  const handleDeleteRecord = (id) => {
    setRecordToDelete(id);
  };

  const confirmDelete = async () => {
    if (recordToDelete) {
      try {
        const record = records.find(r => r.id === recordToDelete);
        if (record.medicalImages && record.medicalImages.length > 0) {
          const deletePromises = record.medicalImages.map(url => {
            const imageRef = ref(storage, url);
            return deleteObject(imageRef);
          });
          await Promise.all(deletePromises);
        }

        const recordRef = doc(db, `artifacts/${firebaseConfig.projectId}/users/${user.uid}/surgery_records`, recordToDelete);
        await deleteDoc(recordRef);
      } catch (error) {
        console.error("Error deleting record: ", error);
      } finally {
        setRecordToDelete(null);
      }
    }
  };

  const renderContent = () => {
    if (!user) {
      return <Login />;
    }

    const pages = {
      Dashboard: <Dashboard records={records} loading={loadingRecords} />,
      'Create Record': <CreateRecord userId={user.uid} />,
      'View Record': <ViewRecord records={records} loading={loadingRecords} onSelectRecord={handleSelectRecord} onEditRecord={handleEditRecord} onDeleteRecord={handleDeleteRecord} />,
      'Record Details': <RecordDetails records={records} selectedRecordId={selectedRecordId} onBackToRecords={handleClearRecord} />,
      'Edit Record': <EditRecord userId={user.uid} record={records.find(r => r.id === editingRecordId)} onBack={handleClearRecord} />,
    };

    return pages[currentPage] || pages.Dashboard;
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {user && (
        <Header
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          user={user}
          appId={firebaseConfig.projectId}
          selectedRecordId={selectedRecordId}
        />
      )}

      <main className={`mx-auto ${currentPage === 'View Record' || currentPage === 'Record Details' ? 'max-w-7xl' : 'max-w-4xl'}`}>
        {renderContent()}
      </main>

      {user && (
        <footer className="p-4 text-center text-xs text-gray-400 border-t mt-10">
          © 2024 Surgery Record Management App. Developed By <strong className="text-gray-500">Mazhar Rayhan</strong>
        </footer>
      )}

      <DeleteConfirmationModal
        isOpen={!!recordToDelete}
        onClose={() => setRecordToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}