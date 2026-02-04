import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import DocumentUploadKiosk from '../components/common/DocumentUploadKiosk';
import Mascot from '../components/common/Mascot';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

interface MeterReadingForm {
  meterId: string;
  reading: number;
  readingDate: string;
  previousReading?: number;
}

const MeterReading = () => {
  const [searchParams] = useSearchParams();
  const serviceType = searchParams.get('type') || 'electricity';
  const navigate = useNavigate();
  const [step, setStep] = useState<'form' | 'upload'>('form');
  const { register, handleSubmit, formState: { errors }, watch } = useForm<MeterReadingForm>();

  const currentReading = watch('reading');
  const previousReading = watch('previousReading');

  const onSubmitForm = () => {
    setStep('upload');
  };

  const handleDocumentUpload = (files: File[]) => {
    toast.success('Meter reading photo uploaded successfully!');
    
    // Submit the complete form
    setTimeout(() => {
      const consumption = currentReading && previousReading ? currentReading - previousReading : 0;
      
      // Store meter reading in localStorage
      const readings = JSON.parse(localStorage.getItem('meter_readings') || '[]');
      readings.push({
        id: `MR-${Date.now()}`,
        serviceType,
        meterId: watch('meterId'),
        currentReading,
        previousReading,
        consumption,
        readingDate: watch('readingDate'),
        photo: files[0]?.name || 'uploaded',
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('meter_readings', JSON.stringify(readings));
      
      toast.success(`Meter reading submitted! Consumption: ${consumption} units`);
      navigate('/status');
    }, 1000);
  };

  const getServiceIcon = () => {
    switch (serviceType) {
      case 'electricity': return '⚡';
      case 'gas': return '🔥';
      case 'water': return '💧';
      default: return '📊';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">{getServiceIcon()}</div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Submit {serviceType.charAt(0).toUpperCase() + serviceType.slice(1)} Meter Reading
          </h1>
          <p className="text-lg text-gray-600">Help us generate accurate bills</p>
        </div>

        {step === 'form' ? (
          <Card className="p-8">
            <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6">
              <Input
                label="Meter Number"
                placeholder="Enter your meter number"
                {...register('meterId', { required: 'Meter number is required' })}
                error={errors.meterId?.message}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Previous Reading"
                  type="number"
                  placeholder="0"
                  {...register('previousReading', { 
                    valueAsNumber: true,
                    min: { value: 0, message: 'Reading cannot be negative' }
                  })}
                  error={errors.previousReading?.message}
                />
                <Input
                  label="Current Reading"
                  type="number"
                  placeholder="0"
                  {...register('reading', { 
                    required: 'Current reading is required',
                    valueAsNumber: true,
                    min: { value: 0, message: 'Reading cannot be negative' },
                    validate: (value) => {
                      if (previousReading && value < previousReading) {
                        return 'Current reading must be greater than previous reading';
                      }
                      return true;
                    }
                  })}
                  error={errors.reading?.message}
                />
              </div>

              {currentReading && previousReading && (
                <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                  <p className="text-lg font-semibold text-green-900">
                    Consumption: {currentReading - previousReading} units
                  </p>
                </div>
              )}

              <Input
                label="Reading Date"
                type="date"
                {...register('readingDate', { required: 'Reading date is required' })}
                error={errors.readingDate?.message}
                defaultValue={new Date().toISOString().split('T')[0]}
              />

              <div className="flex gap-4">
                <Button type="button" variant="outline" onClick={() => navigate(-1)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  Next: Take Photo
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          <Card className="p-8">
            <DocumentUploadKiosk
              documentType="meter_reading"
              onUpload={handleDocumentUpload}
              onComplete={() => setStep('form')}
              maxFiles={1}
            />
          </Card>
        )}
      </main>

      <Mascot 
        message="Make sure the meter display is clearly visible in the photo!" 
        emotion="helping"
        position="bottom-left"
      />
    </div>
  );
};

export default MeterReading;
