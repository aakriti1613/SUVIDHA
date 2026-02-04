import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import FileUpload from '../components/common/FileUpload';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

interface NewConnectionForm {
  serviceType: string;
  fullName: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  email: string;
  phoneNumber: string;
  connectionType: string;
  description?: string;
}

const Services = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const serviceType = searchParams.get('type') || 'electricity';
  const [showNewConnectionForm, setShowNewConnectionForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, reset } = useForm<NewConnectionForm>();

  const onSubmitConnection = async (data: NewConnectionForm) => {
    setIsSubmitting(true);
    
    // Mock submission - works immediately
    toast.loading('Submitting connection request...', { id: 'connection' });
    
    setTimeout(() => {
      // Generate mock request ID
      const requestId = `REQ-${serviceType.toUpperCase()}-${Date.now().toString().slice(-6)}`;
      
      toast.success(`Connection request submitted successfully! Request ID: ${requestId}`, { id: 'connection' });
      
      // Store in localStorage for status tracking
      const requests = JSON.parse(localStorage.getItem('connection_requests') || '[]');
      requests.push({
        id: requestId,
        serviceType: serviceType,
        ...data,
        status: 'pending',
        created_at: new Date().toISOString(),
      });
      localStorage.setItem('connection_requests', JSON.stringify(requests));
      
      reset();
      setShowNewConnectionForm(false);
      
      // Navigate to status page after a delay
      setTimeout(() => {
        navigate(`/status?request=${requestId}`);
      }, 1000);
    }, 1000);
    
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-8 capitalize">
          {serviceType} {t('common.services')}
        </h1>

        {!showNewConnectionForm ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="text-center p-8 hover:shadow-2xl transition-all">
              <div className="text-5xl mb-4">💳</div>
              <h2 className="text-2xl font-bold mb-4">{t('services.viewBills')}</h2>
              <p className="text-gray-600 mb-6">View and manage your utility bills</p>
              <Button onClick={() => navigate(`/bills?type=${serviceType}`)} className="w-full">
                {t('services.viewBills')}
              </Button>
            </Card>
            <Card className="text-center p-8 hover:shadow-2xl transition-all">
              <div className="text-5xl mb-4">🔌</div>
              <h2 className="text-2xl font-bold mb-4">{t('services.newConnection')}</h2>
              <p className="text-gray-600 mb-6">Apply for new utility connections</p>
              <Button variant="secondary" onClick={() => setShowNewConnectionForm(true)} className="w-full">
                Apply Now
              </Button>
            </Card>
            <Card className="text-center p-8 hover:shadow-2xl transition-all">
              <div className="text-5xl mb-4">📊</div>
              <h2 className="text-2xl font-bold mb-4">Submit Meter Reading</h2>
              <p className="text-gray-600 mb-6">Submit your meter reading with photo</p>
              <Button variant="outline" onClick={() => navigate(`/meter-reading?type=${serviceType}`)} className="w-full">
                Submit Reading
              </Button>
            </Card>
          </div>
        ) : (
          <Card className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">{t('services.newConnection')}</h2>
              <Button variant="outline" size="sm" onClick={() => setShowNewConnectionForm(false)}>
                {t('common.back')}
              </Button>
            </div>

            <form onSubmit={handleSubmit(onSubmitConnection)} className="space-y-4">
              <Input
                label="Full Name"
                {...register('fullName', { required: 'Full name is required' })}
                error={errors.fullName?.message}
              />

              <Input
                label="Email"
                type="email"
                {...register('email', { required: 'Email is required' })}
                error={errors.email?.message}
              />

              <Input
                label="Phone Number"
                {...register('phoneNumber', { required: 'Phone number is required' })}
                error={errors.phoneNumber?.message}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Connection Type
                </label>
                <select
                  {...register('connectionType', { required: 'Connection type is required' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select connection type</option>
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                  <option value="industrial">Industrial</option>
                </select>
                {errors.connectionType && (
                  <p className="mt-1 text-sm text-red-600">{errors.connectionType.message}</p>
                )}
              </div>

              <Input
                label="Address"
                {...register('address', { required: 'Address is required' })}
                error={errors.address?.message}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="City"
                  {...register('city', { required: 'City is required' })}
                  error={errors.city?.message}
                />
                <Input
                  label="State"
                  {...register('state', { required: 'State is required' })}
                  error={errors.state?.message}
                />
              </div>

              <Input
                label="Pincode"
                {...register('pincode', { required: 'Pincode is required', pattern: { value: /^\d{6}$/, message: 'Invalid pincode' } })}
                error={errors.pincode?.message}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Details (Optional)
                </label>
                <textarea
                  {...register('description')}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Any additional information..."
                />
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
                  {isSubmitting ? t('common.loading') : 'Submit Application'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowNewConnectionForm(false)}>
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          </Card>
        )}
      </main>
    </div>
  );
};

export default Services;
