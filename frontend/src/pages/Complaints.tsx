import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import FileUpload from '../components/common/FileUpload';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

interface Complaint {
  id: string;
  ticket_number: string;
  complaint_type: string;
  service_type: string;
  description: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  created_at: string;
  updated_at: string;
}

interface ComplaintForm {
  complaintType: string;
  serviceType: string;
  description: string;
}

const Complaints = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const { register, handleSubmit, formState: { errors }, reset } = useForm<ComplaintForm>();

  useEffect(() => {
    // Load complaints from localStorage
    const storedComplaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    if (storedComplaints.length > 0) {
      setComplaints(storedComplaints);
    } else {
      // Initial mock data
      setComplaints([
        {
          id: '1',
          ticket_number: 'TKT-2024-001',
          complaint_type: 'Billing Issue',
          service_type: 'electricity',
          description: 'Incorrect bill amount charged',
          status: 'pending',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]);
    }
  }, []);

  const onSubmitComplaint = async (data: ComplaintForm) => {
    setIsSubmitting(true);
    
    // Mock submission - works immediately
    toast.loading('Registering complaint...', { id: 'complaint' });
    
    setTimeout(() => {
      // Generate mock ticket number
      const ticketNumber = `TKT-${Date.now().toString().slice(-6)}`;
      const newComplaint: Complaint = {
        id: Date.now().toString(),
        ticket_number: ticketNumber,
        complaint_type: data.complaintType,
        service_type: data.serviceType,
        description: data.description,
        status: 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      // Add to state and localStorage
      const updatedComplaints = [newComplaint, ...complaints];
      setComplaints(updatedComplaints);
      localStorage.setItem('complaints', JSON.stringify(updatedComplaints));
      
      toast.success(`Complaint registered successfully! Ticket: ${ticketNumber}`, { id: 'complaint' });
      reset();
      setShowForm(false);
    }, 1000);
    
    setIsSubmitting(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved':
      case 'closed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-900">{t('common.complaints')}</h1>
          <Button onClick={() => setShowForm(true)}>
            {t('complaints.registerComplaint')}
          </Button>
        </div>

        {showForm ? (
          <Card className="max-w-2xl mx-auto mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">{t('complaints.registerComplaint')}</h2>
              <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>
                {t('common.back')}
              </Button>
            </div>

            <form onSubmit={handleSubmit(onSubmitComplaint)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Type
                </label>
                <select
                  {...register('serviceType', { required: 'Service type is required' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select service</option>
                  <option value="electricity">Electricity</option>
                  <option value="gas">Gas</option>
                  <option value="water">Water</option>
                </select>
                {errors.serviceType && (
                  <p className="mt-1 text-sm text-red-600">{errors.serviceType.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('complaints.complaintType')}
                </label>
                <select
                  {...register('complaintType', { required: 'Complaint type is required' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select complaint type</option>
                  <option value="Billing Issue">Billing Issue</option>
                  <option value="Service Disruption">Service Disruption</option>
                  <option value="Connection Problem">Connection Problem</option>
                  <option value="Meter Reading">Meter Reading</option>
                  <option value="Other">Other</option>
                </select>
                {errors.complaintType && (
                  <p className="mt-1 text-sm text-red-600">{errors.complaintType.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('complaints.description')}
                </label>
                <textarea
                  {...register('description', { required: 'Description is required', minLength: { value: 10, message: 'Description must be at least 10 characters' } })}
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Describe your complaint in detail..."
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>

              <FileUpload
                label="Supporting Documents (Optional)"
                accept=".pdf,.jpg,.jpeg,.png"
                multiple={true}
                maxSize={5}
                onFilesChange={setUploadedFiles}
              />

              <div className="flex gap-4 pt-4">
                <Button type="submit" disabled={isSubmitting} className="flex-1">
                  {isSubmitting ? t('common.loading') : t('common.submit')}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          </Card>
        ) : null}

        {loading ? (
          <Card>
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-gray-600">{t('common.loading')}</p>
            </div>
          </Card>
        ) : complaints.length === 0 ? (
          <Card>
            <p className="text-gray-600 text-center py-8">No complaints found. Register a new complaint to get started.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {complaints.map((complaint) => (
              <Card key={complaint.id} className="p-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">
                        {t('complaints.ticketNumber')}: {complaint.ticket_number}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(complaint.status)}`}>
                        {complaint.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-2">
                      <span className="font-medium">Type:</span> {complaint.complaint_type} | <span className="font-medium">Service:</span> {complaint.service_type}
                    </p>
                    <p className="text-gray-700 mb-4">{complaint.description}</p>
                    <div className="text-sm text-gray-500">
                      <p>Created: {formatDate(complaint.created_at)}</p>
                      <p>Last Updated: {formatDate(complaint.updated_at)}</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => navigate(`/status?ticket=${complaint.ticket_number}`)}
                  >
                    Track Status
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

export default Complaints;
