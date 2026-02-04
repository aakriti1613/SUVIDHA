import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import toast from 'react-hot-toast';
import { CheckCircleIcon, ClockIcon, XCircleIcon } from '@heroicons/react/24/outline';

interface StatusUpdate {
  status: string;
  message: string;
  updated_at: string;
  updated_by?: string;
}

interface StatusItem {
  id: string;
  ticket_number?: string;
  request_id?: string;
  type: 'complaint' | 'connection_request' | 'payment';
  status: 'pending' | 'in_progress' | 'resolved' | 'closed' | 'approved' | 'rejected' | 'completed' | 'failed';
  title: string;
  description: string;
  created_at: string;
  updated_at: string;
  status_history?: StatusUpdate[];
}

const Status = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const ticketNumber = searchParams.get('ticket');
  const requestId = searchParams.get('request');
  const [trackingId, setTrackingId] = useState(ticketNumber || requestId || '');
  const [statusItem, setStatusItem] = useState<StatusItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [allStatuses, setAllStatuses] = useState<StatusItem[]>([]);

  useEffect(() => {
    loadAllStatuses();
    if (ticketNumber || requestId) {
      handleTrack(ticketNumber || requestId || '');
    }
  }, [ticketNumber, requestId]);

  const loadAllStatuses = () => {
    // Load from localStorage
    const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    const connections = JSON.parse(localStorage.getItem('connection_requests') || '[]');
    const meterReadings = JSON.parse(localStorage.getItem('meter_readings') || '[]');
    
    const statusItems: StatusItem[] = [];
    
    // Convert complaints to status items
    complaints.forEach((complaint: any) => {
      statusItems.push({
        id: complaint.id,
        ticket_number: complaint.ticket_number,
        type: 'complaint',
        status: complaint.status,
        title: complaint.complaint_type,
        description: complaint.description,
        created_at: complaint.created_at,
        updated_at: complaint.updated_at,
        status_history: [
          {
            status: 'pending',
            message: 'Complaint registered',
            updated_at: complaint.created_at,
          },
          ...(complaint.status !== 'pending' ? [{
            status: complaint.status,
            message: `Status updated to ${complaint.status}`,
            updated_at: complaint.updated_at,
          }] : []),
        ],
      });
    });
    
    // Convert connection requests to status items
    connections.forEach((conn: any) => {
      statusItems.push({
        id: conn.id,
        request_id: conn.id,
        type: 'connection_request',
        status: conn.status || 'pending',
        title: `New ${conn.serviceType} Connection`,
        description: `${conn.connectionType} connection - ${conn.address}`,
        created_at: conn.created_at,
        updated_at: conn.updated_at || conn.created_at,
        status_history: [
          {
            status: 'pending',
            message: 'Application submitted',
            updated_at: conn.created_at,
          },
          ...(conn.status === 'approved' ? [{
            status: 'approved',
            message: 'Connection approved. Installation scheduled',
            updated_at: conn.updated_at || conn.created_at,
          }] : []),
        ],
      });
    });
    
    // Convert meter readings to status items
    meterReadings.forEach((reading: any) => {
      statusItems.push({
        id: reading.id,
        request_id: reading.id,
        type: 'payment',
        status: 'completed',
        title: `Meter Reading - ${reading.serviceType}`,
        description: `Meter ${reading.meterId}: ${reading.consumption} units consumed`,
        created_at: reading.createdAt,
        updated_at: reading.createdAt,
        status_history: [
          {
            status: 'completed',
            message: `Meter reading submitted successfully. Consumption: ${reading.consumption} units`,
            updated_at: reading.createdAt,
          },
        ],
      });
    });
    
    // Add default mock data if nothing exists
    if (statusItems.length === 0) {
      statusItems.push(
        {
          id: '1',
          ticket_number: 'TKT-2024-001',
          type: 'complaint',
          status: 'in_progress',
          title: 'Billing Issue',
          description: 'Incorrect bill amount charged',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString(),
          status_history: [
            {
              status: 'pending',
              message: 'Complaint registered',
              updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
              status: 'in_progress',
              message: 'Under review by support team',
              updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            },
          ],
        },
        {
          id: '2',
          request_id: 'REQ-2024-001',
          type: 'connection_request',
          status: 'approved',
          title: 'New Electricity Connection',
          description: 'Residential connection request',
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          status_history: [
            {
              status: 'pending',
              message: 'Application submitted',
              updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
              status: 'in_progress',
              message: 'Application under review',
              updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
              status: 'approved',
              message: 'Connection approved. Installation scheduled',
              updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            },
          ],
        }
      );
    }
    
    setAllStatuses(statusItems);
  };

  const handleTrack = (id: string) => {
    if (!id.trim()) {
      toast.error('Please enter a ticket number or request ID');
      return;
    }
    
    setLoading(true);
    
    // Find in loaded statuses
    setTimeout(() => {
      const found = allStatuses.find(
        (item) => item.ticket_number === id || item.request_id === id
      );
      
      if (found) {
        setStatusItem(found);
        toast.success('Status found!');
      } else {
        // Show helpful message without error styling
        toast('No status found for this ID. Showing all requests instead.', { icon: 'ℹ️' });
        // Show first status as example
        if (allStatuses.length > 0) {
          setStatusItem(allStatuses[0]);
        }
      }
      setLoading(false);
    }, 500);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
      case 'closed':
      case 'approved':
      case 'completed':
        return <CheckCircleIcon className="h-6 w-6 text-green-500" />;
      case 'rejected':
      case 'failed':
        return <XCircleIcon className="h-6 w-6 text-red-500" />;
      default:
        return <ClockIcon className="h-6 w-6 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved':
      case 'closed':
      case 'approved':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'rejected':
      case 'failed':
        return 'bg-red-100 text-red-800';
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
        <h1 className="text-4xl font-bold text-gray-900 mb-8">{t('status.trackStatus')}</h1>

        {/* Track by ID */}
        <Card className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Track Your Request</h2>
          <div className="flex gap-4">
            <Input
              placeholder="Enter Ticket Number or Request ID"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleTrack(trackingId)}
              className="flex-1"
            />
            <Button onClick={() => handleTrack(trackingId)} disabled={loading}>
              {loading ? t('common.loading') : 'Track'}
            </Button>
          </div>
        </Card>

        {/* Current Status */}
        {statusItem && (
          <Card className="mb-8">
            <div className="flex items-start gap-4 mb-6">
              {getStatusIcon(statusItem.status)}
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-2">
                  <h3 className="text-2xl font-bold text-gray-900">{statusItem.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(statusItem.status)}`}>
                    {statusItem.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <p className="text-gray-600 mb-2">
                  {statusItem.ticket_number && `Ticket: ${statusItem.ticket_number}`}
                  {statusItem.request_id && `Request ID: ${statusItem.request_id}`}
                </p>
                <p className="text-gray-700">{statusItem.description}</p>
              </div>
            </div>

            {statusItem.status_history && statusItem.status_history.length > 0 && (
              <div className="mt-6">
                <h4 className="text-lg font-semibold mb-4">{t('status.statusHistory')}</h4>
                <div className="space-y-4">
                  {statusItem.status_history.map((update, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full ${
                          index === statusItem.status_history!.length - 1 ? 'bg-primary' : 'bg-gray-300'
                        }`} />
                        {index < statusItem.status_history!.length - 1 && (
                          <div className="w-0.5 h-full bg-gray-300 mt-2" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(update.status)}`}>
                            {update.status.replace('_', ' ').toUpperCase()}
                          </span>
                          <span className="text-sm text-gray-500">{formatDate(update.updated_at)}</span>
                        </div>
                        <p className="text-gray-700">{update.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        )}

        {/* All Statuses */}
        {allStatuses.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">All Your Requests</h2>
            <div className="space-y-4">
              {allStatuses.map((item) => (
                <Card key={item.id} className="p-6">
                  <div className="flex items-start gap-4">
                    {getStatusIcon(item.status)}
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">{item.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(item.status)}`}>
                          {item.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-2">
                        {item.ticket_number && `Ticket: ${item.ticket_number}`}
                        {item.request_id && `Request ID: ${item.request_id}`}
                      </p>
                      <p className="text-gray-700 mb-2">{item.description}</p>
                      <p className="text-sm text-gray-500">
                        Created: {formatDate(item.created_at)} | Updated: {formatDate(item.updated_at)}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setTrackingId(item.ticket_number || item.request_id || '');
                        handleTrack(item.ticket_number || item.request_id || '');
                      }}
                    >
                      View Details
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Status;
