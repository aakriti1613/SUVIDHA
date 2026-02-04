import { useState, useRef } from 'react';
import { DocumentArrowUpIcon, CameraIcon, XMarkIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

interface DocumentUploadKioskProps {
  documentType: 'aadhaar' | 'address_proof' | 'meter_reading' | 'complaint_evidence' | 'bill_copy' | 'id_proof';
  onUpload: (files: File[]) => void;
  onComplete?: () => void;
  maxFiles?: number;
}

const documentTypes = {
  aadhaar: {
    title: 'Aadhaar Card',
    description: 'Upload your Aadhaar card for identity verification',
    icon: '🆔',
    instructions: 'Place your Aadhaar card on the scanner or take a photo',
    accept: 'image/*',
  },
  address_proof: {
    title: 'Address Proof',
    description: 'Upload address proof document (Electricity bill, Rent agreement, etc.)',
    icon: '🏠',
    instructions: 'Place your address proof document on the scanner',
    accept: 'image/*,.pdf',
  },
  meter_reading: {
    title: 'Meter Reading Photo',
    description: 'Take a clear photo of your meter reading',
    icon: '📸',
    instructions: 'Position camera to capture the full meter display clearly',
    accept: 'image/*',
  },
  complaint_evidence: {
    title: 'Complaint Evidence',
    description: 'Upload photos or documents related to your complaint',
    icon: '📋',
    instructions: 'Take photos or scan documents showing the issue',
    accept: 'image/*,.pdf',
  },
  bill_copy: {
    title: 'Bill Copy',
    description: 'Upload a copy of your bill for dispute resolution',
    icon: '🧾',
    instructions: 'Place your bill on the scanner or take a photo',
    accept: 'image/*,.pdf',
  },
  id_proof: {
    title: 'ID Proof',
    description: 'Upload any government-issued ID proof',
    icon: '🪪',
    instructions: 'Place your ID card on the scanner or take a photo',
    accept: 'image/*',
  },
};

const DocumentUploadKiosk = ({
  documentType,
  onUpload,
  onComplete,
  maxFiles = 1,
}: DocumentUploadKioskProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const config = documentTypes[documentType];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    const newFiles = maxFiles === 1 ? [selectedFiles[0]] : [...files, ...selectedFiles].slice(0, maxFiles);
    
    setFiles(newFiles);
    
    // Create previews
    const newPreviews: string[] = [];
    newFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result as string);
        if (newPreviews.length === newFiles.length) {
          setPreviews(newPreviews);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleScan = () => {
    setIsScanning(true);
    // Simulate scanning process
    setTimeout(() => {
      // Trigger file input
      fileInputRef.current?.click();
      setIsScanning(false);
    }, 1500);
  };

  const handleCameraCapture = () => {
    cameraInputRef.current?.click();
  };

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    setFiles(newFiles);
    setPreviews(newPreviews);
  };

  const handleSubmit = () => {
    if (files.length > 0) {
      onUpload(files);
      onComplete?.();
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="text-6xl mb-4">{config.icon}</div>
        <h3 className="text-3xl font-bold text-gray-900 mb-2">{config.title}</h3>
        <p className="text-lg text-gray-600">{config.description}</p>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-6">
        <p className="text-lg font-medium text-blue-900 text-center">{config.instructions}</p>
      </div>

      {/* Upload Options */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleScan}
          disabled={isScanning}
          className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
        >
          <DocumentArrowUpIcon className="h-16 w-16 mb-4" />
          <span className="text-xl font-bold">{isScanning ? 'Scanning...' : 'Scan Document'}</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleCameraCapture}
          className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all"
        >
          <CameraIcon className="h-16 w-16 mb-4" />
          <span className="text-xl font-bold">Take Photo</span>
        </motion.button>
      </div>

      {/* Hidden Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept={config.accept}
        multiple={maxFiles > 1}
        onChange={handleFileSelect}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Preview */}
      <AnimatePresence>
        {previews.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4 mb-6"
          >
            <h4 className="text-xl font-semibold text-gray-900">Uploaded Documents</h4>
            {previews.map((preview, index) => (
              <div key={index} className="relative bg-gray-100 rounded-xl p-4">
                <div className="flex items-center gap-4">
                  <img src={preview} alt={`Preview ${index + 1}`} className="w-32 h-32 object-cover rounded-lg" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{files[index]?.name}</p>
                    <p className="text-sm text-gray-600">
                      {(files[index]?.size || 0) / 1024} KB
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <CheckCircleIcon className="h-5 w-5 text-green-500" />
                      <span className="text-sm text-green-600">Uploaded successfully</span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFile(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit Button */}
      {files.length > 0 && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={handleSubmit}
          className="w-full py-4 bg-gradient-to-r from-primary to-secondary text-white text-xl font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
        >
          Continue with {files.length} Document{files.length > 1 ? 's' : ''}
        </motion.button>
      )}
    </div>
  );
};

export default DocumentUploadKiosk;


