import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

interface Bill {
  id: string;
  bill_number: string;
  amount: number;
  due_date: string;
  status: 'pending' | 'paid' | 'overdue';
  period?: string;
  service_type?: string;
}

const Bills = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const serviceType = searchParams.get('type') || 'electricity';
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState<string | null>(null);
  const navigate = useNavigate();

  // Mock bills - always shown immediately
  const getMockBills = (): Bill[] => [
    {
      id: '1',
      bill_number: `${serviceType.toUpperCase()}-2024-001`,
      amount: 2500.00,
      due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'pending',
      period: 'January 2024',
      service_type: serviceType,
    },
    {
      id: '2',
      bill_number: `${serviceType.toUpperCase()}-2024-002`,
      amount: 1800.50,
      due_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'overdue',
      period: 'December 2023',
      service_type: serviceType,
    },
    {
      id: '3',
      bill_number: `${serviceType.toUpperCase()}-2024-003`,
      amount: 3200.75,
      due_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'pending',
      period: 'February 2024',
      service_type: serviceType,
    },
  ];

  useEffect(() => {
    // Always show mock bills immediately
    setBills(getMockBills());
    setLoading(false);
  }, [serviceType]);

  const handlePayBill = async (bill: Bill) => {
    if (processingPayment) return;
    
    setProcessingPayment(bill.id);
    toast.loading('Initializing payment...', { id: 'payment' });

    try {
      // Ensure we have all required data
      if (!bill.id || !bill.amount) {
        throw new Error('Invalid bill data');
      }

      // Prepare payment request with all required fields
      const paymentData = {
        billId: bill.id,
        amount: bill.amount,
        serviceType: serviceType,
        firstName: user?.name || 'Customer',
        email: user?.email || `${user?.phoneNumber || 'user'}@suvidha.gov.in`,
        phone: user?.phoneNumber || '',
        userId: user?.id || undefined, // Include userId if available
      };

      console.log('[Frontend] Sending payment request:', paymentData);

      // Call backend to create PayU payment
      const response = await api.post('/payment/create', paymentData);

      console.log('[Frontend] Payment response:', response.data);

      if (response.data.success && response.data.payuForm) {
        toast.success('Redirecting to PayU payment gateway...', { id: 'payment' });
        
        // Create and submit PayU form - ALWAYS use real PayU
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = response.data.payuForm.action;

        // PayU requires these specific field names
        const payuFields = {
          key: response.data.payuForm.key,
          txnid: response.data.payuForm.txnid,
          amount: response.data.payuForm.amount,
          productinfo: response.data.payuForm.productinfo,
          firstname: response.data.payuForm.firstname,
          email: response.data.payuForm.email,
          phone: response.data.payuForm.phone,
          surl: response.data.payuForm.surl,
          furl: response.data.payuForm.furl,
          hash: response.data.payuForm.hash,
        };

        // Add all PayU form fields
        Object.entries(payuFields).forEach(([key, value]) => {
          if (value) {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = value as string;
            form.appendChild(input);
          }
        });

        console.log('[Frontend] Submitting PayU form to:', response.data.payuForm.action);
        console.log('[Frontend] PayU Mode:', response.data.mode || 'TEST');

        document.body.appendChild(form);
        form.submit();
      } else {
        throw new Error('Invalid response from payment service');
      }
    } catch (error: any) {
      console.error('[Frontend] Payment creation failed:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to initialize payment. Please try again.';
      const errorDetails = error.response?.data?.error || '';
      const instructions = error.response?.data?.instructions || '';
      
      toast.error(
        <div>
          <div>{errorMessage}</div>
          {errorDetails && <div className="text-xs mt-1">{errorDetails}</div>}
          {instructions && <div className="text-xs mt-1">{instructions}</div>}
        </div>,
        { id: 'payment', duration: 6000 }
      );
      setProcessingPayment(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-900">{t('common.bills')}</h1>
          <div className="flex gap-2">
            <Button
              variant={serviceType === 'electricity' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => navigate('/bills?type=electricity')}
            >
              Electricity
            </Button>
            <Button
              variant={serviceType === 'gas' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => navigate('/bills?type=gas')}
            >
              Gas
            </Button>
            <Button
              variant={serviceType === 'water' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => navigate('/bills?type=water')}
            >
              Water
            </Button>
          </div>
        </div>

        {loading ? (
          <Card>
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-gray-600">{t('common.loading')}</p>
            </div>
          </Card>
        ) : bills.length === 0 ? (
          <Card>
            <p className="text-gray-600 text-center py-8">{t('bills.noBills')}</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {bills.map((bill) => (
              <Card key={bill.id} className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">{bill.bill_number}</h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(bill.status)}`}>
                        {t(`bills.${bill.status}`)}
                      </span>
                    </div>
                    {bill.period && (
                      <p className="text-gray-600 mb-2">{bill.period}</p>
                    )}
                    <p className="text-gray-600">
                      {t('bills.dueDate')}: <span className="font-medium">{formatDate(bill.due_date)}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-gray-600">{t('bills.amount')}</p>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(bill.amount)}</p>
                    </div>
                    {bill.status !== 'paid' && (
                      <Button 
                        onClick={() => handlePayBill(bill)}
                        disabled={processingPayment === bill.id}
                        isLoading={processingPayment === bill.id}
                      >
                        {t('bills.payNow')}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Bills;
