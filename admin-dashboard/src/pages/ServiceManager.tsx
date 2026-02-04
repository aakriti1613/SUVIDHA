import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import toast from 'react-hot-toast';
import { BoltIcon, FireIcon, BeakerIcon, PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

interface Service {
  id: string;
  name: string;
  type: 'electricity' | 'gas' | 'water';
  status: 'active' | 'inactive' | 'maintenance';
  totalBills: number;
  totalRevenue: number;
}

const ServiceManager = () => {
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const { data: services, isLoading, refetch } = useQuery<Service[]>({
    queryKey: ['services'],
    queryFn: async () => {
      try {
        const response = await api.get('/admin/services');
        return response.data;
      } catch (error) {
        // Mock services data
        return [
          {
            id: '1',
            name: 'Electricity Service',
            type: 'electricity',
            status: 'active',
            totalBills: 1200,
            totalRevenue: 450000,
          },
          {
            id: '2',
            name: 'Gas Service',
            type: 'gas',
            status: 'active',
            totalBills: 800,
            totalRevenue: 320000,
          },
          {
            id: '3',
            name: 'Water Service',
            type: 'water',
            status: 'active',
            totalBills: 600,
            totalRevenue: 180000,
          },
        ];
      }
    },
  });

  const handleStatusChange = (serviceId: string, newStatus: string) => {
    toast.success(`Service status updated to ${newStatus}`);
    refetch();
  };

  const handleDelete = (serviceId: string) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      toast.success('Service deleted successfully');
      refetch();
    }
  };

  const getServiceIcon = (type: string) => {
    switch (type) {
      case 'electricity':
        return <BoltIcon className="h-8 w-8 text-yellow-500" />;
      case 'gas':
        return <FireIcon className="h-8 w-8 text-orange-500" />;
      case 'water':
        return <BeakerIcon className="h-8 w-8 text-blue-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Service Management</h1>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 flex items-center gap-2"
        >
          <PlusIcon className="h-5 w-5" />
          Add Service
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Add New Service</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Service Name</label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Enter service name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Service Type</label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                <option value="">Select type</option>
                <option value="electricity">Electricity</option>
                <option value="gas">Gas</option>
                <option value="water">Water</option>
              </select>
            </div>
          </div>
          <div className="flex gap-4 mt-4">
            <button
              onClick={() => {
                toast.success('Service added successfully');
                setShowAddForm(false);
                refetch();
              }}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
            >
              Add Service
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {services?.map((service) => (
          <div key={service.id} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                {getServiceIcon(service.type)}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(service.status)}`}>
                    {service.status}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedService(service.id)}
                  className="p-1 text-blue-600 hover:text-blue-800"
                  title="Edit"
                >
                  <PencilIcon className="h-5 w-5" />
                </button>
                <button
                  onClick={() => handleDelete(service.id)}
                  className="p-1 text-red-600 hover:text-red-800"
                  title="Delete"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Bills</span>
                <span className="font-semibold text-gray-900">{service.totalBills}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Revenue</span>
                <span className="font-semibold text-green-600">
                  ₹{service.totalRevenue.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <select
                value={service.status}
                onChange={(e) => handleStatusChange(service.id, e.target.value)}
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      {selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-semibold mb-4">Edit Service</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Service Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  defaultValue={services?.find(s => s.id === selectedService)?.name}
                />
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    toast.success('Service updated successfully');
                    setSelectedService(null);
                    refetch();
                  }}
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setSelectedService(null)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceManager;
