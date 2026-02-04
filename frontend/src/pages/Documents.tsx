import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FileUpload from '../components/common/FileUpload';
import toast from 'react-hot-toast';
import { DocumentArrowUpIcon, DocumentTextIcon, ArrowDownTrayIcon, TrashIcon } from '@heroicons/react/24/outline';

interface Document {
  id: string;
  name: string;
  size: number;
  type: string;
  uploaded_at: string;
  category?: string;
}

const Documents = () => {
  const { t } = useTranslation();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  useEffect(() => {
    // Load documents from localStorage
    const storedDocs = JSON.parse(localStorage.getItem('documents') || '[]');
    setDocuments(storedDocs);
  }, []);

  const handleFileUpload = () => {
    if (uploadedFiles.length === 0) {
      toast.error('Please select at least one file to upload');
      return;
    }

    // Mock upload - works immediately
    toast.loading('Uploading documents...', { id: 'upload' });

    setTimeout(() => {
      const newDocuments: Document[] = uploadedFiles.map((file) => ({
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        type: file.type,
        uploaded_at: new Date().toISOString(),
        category: 'general',
      }));

      const updatedDocs = [...newDocuments, ...documents];
      setDocuments(updatedDocs);
      localStorage.setItem('documents', JSON.stringify(updatedDocs));
      
      toast.success(`${uploadedFiles.length} document(s) uploaded successfully!`, { id: 'upload' });
      setUploadedFiles([]);
      setShowUploadForm(false);
    }, 1000);
  };

  const handleDownload = (doc: Document) => {
    // Mock download
    toast.success(`Downloading ${doc.name}...`);
    // In a real app, this would download the actual file
  };

  const handleDelete = (docId: string) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      const updatedDocs = documents.filter(doc => doc.id !== docId);
      setDocuments(updatedDocs);
      localStorage.setItem('documents', JSON.stringify(updatedDocs));
      toast.success('Document deleted successfully');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-900">My Documents</h1>
          <Button onClick={() => setShowUploadForm(true)}>
            <DocumentArrowUpIcon className="h-5 w-5 mr-2 inline" />
            Upload Documents
          </Button>
        </div>

        {showUploadForm && (
          <Card className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Upload Documents</h2>
              <Button variant="outline" size="sm" onClick={() => setShowUploadForm(false)}>
                Cancel
              </Button>
            </div>
            <FileUpload
              label="Select Documents"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              multiple={true}
              maxSize={10}
              onFilesChange={setUploadedFiles}
            />
            <div className="flex gap-4 mt-6">
              <Button onClick={handleFileUpload} disabled={uploadedFiles.length === 0} className="flex-1">
                Upload {uploadedFiles.length > 0 && `(${uploadedFiles.length})`}
              </Button>
              <Button variant="outline" onClick={() => {
                setShowUploadForm(false);
                setUploadedFiles([]);
              }}>
                Cancel
              </Button>
            </div>
          </Card>
        )}

        {documents.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <DocumentTextIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No documents uploaded yet</p>
              <Button onClick={() => setShowUploadForm(true)}>
                Upload Your First Document
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc) => (
              <Card key={doc.id} className="p-4">
                <div className="flex items-start gap-3">
                  <DocumentTextIcon className="h-10 w-10 text-blue-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{doc.name}</h3>
                    <p className="text-sm text-gray-500">{formatFileSize(doc.size)}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Uploaded: {formatDate(doc.uploaded_at)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(doc)}
                    className="flex-1"
                  >
                    <ArrowDownTrayIcon className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(doc.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Documents;


