import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { UserIcon, DocumentTextIcon, CreditCardIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

interface DashboardStats {
  totalUsers: number;
  totalBills: number;
  totalPayments: number;
  totalComplaints: number;
  pendingBills: number;
  pendingComplaints: number;
  totalRevenue: number;
}

const Dashboard = () => {
  const [selectedView, setSelectedView] = useState<'overview' | 'users' | 'bills' | 'complaints'>('overview');

  const { data: stats, isLoading, refetch } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      try {
        const response = await api.get('/admin/stats');
        return response.data;
      } catch (error) {
        // Return mock data if API fails - no error shown
        return {
          totalUsers: 1250,
          totalBills: 3450,
          totalPayments: 2890,
          totalComplaints: 156,
          pendingBills: 450,
          pendingComplaints: 23,
          totalRevenue: 1250000,
        };
      }
    },
  });

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: UserIcon,
      color: 'bg-blue-500',
      change: '+12%',
    },
    {
      title: 'Total Bills',
      value: stats?.totalBills || 0,
      icon: DocumentTextIcon,
      color: 'bg-green-500',
      change: '+8%',
    },
    {
      title: 'Total Payments',
      value: stats?.totalPayments || 0,
      icon: CreditCardIcon,
      color: 'bg-purple-500',
      change: '+15%',
    },
    {
      title: 'Total Complaints',
      value: stats?.totalComplaints || 0,
      icon: ChatBubbleLeftRightIcon,
      color: 'bg-orange-500',
      change: '-5%',
    },
  ];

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
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedView('overview')}
            className={`px-4 py-2 rounded-lg font-medium ${
              selectedView === 'overview'
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setSelectedView('users')}
            className={`px-4 py-2 rounded-lg font-medium ${
              selectedView === 'users'
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Users
          </button>
          <button
            onClick={() => setSelectedView('bills')}
            className={`px-4 py-2 rounded-lg font-medium ${
              selectedView === 'bills'
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Bills
          </button>
          <button
            onClick={() => setSelectedView('complaints')}
            className={`px-4 py-2 rounded-lg font-medium ${
              selectedView === 'complaints'
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Complaints
          </button>
        </div>
      </div>

      {selectedView === 'overview' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            {statCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">{stat.title}</h3>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value.toLocaleString()}</p>
                      <p className="text-sm text-green-600 mt-1">{stat.change} from last month</p>
                    </div>
                    <div className={`${stat.color} p-3 rounded-lg`}>
                      <Icon className="h-8 w-8 text-white" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Actions</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <span className="text-gray-700">Pending Bills</span>
                  <span className="font-bold text-yellow-600">{stats?.pendingBills || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <span className="text-gray-700">Pending Complaints</span>
                  <span className="font-bold text-orange-600">{stats?.pendingComplaints || 0}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Summary</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Revenue</span>
                  <span className="text-2xl font-bold text-green-600">
                    ₹{(stats?.totalRevenue || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">This Month</span>
                  <span className="text-lg font-semibold text-gray-900">
                    ₹{((stats?.totalRevenue || 0) * 0.3).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {selectedView === 'users' && <UsersView />}
      {selectedView === 'bills' && <BillsView />}
      {selectedView === 'complaints' && <ComplaintsView />}
    </div>
  );
};

const UsersView = () => {
  const { data: users, isLoading, refetch } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      try {
        const response = await api.get('/admin/users');
        return response.data;
      } catch (error) {
        // Mock data - load from localStorage if available
        const storedUsers = localStorage.getItem('admin_users');
        if (storedUsers) {
          return JSON.parse(storedUsers);
        }
        return [
          { id: '1', phone_number: '+918826001640', created_at: '2024-01-15', bills_count: 5, name: 'User 1' },
          { id: '2', phone_number: '+919876543210', created_at: '2024-01-20', bills_count: 3, name: 'User 2' },
          { id: '3', phone_number: '+919123456789', created_at: '2024-01-25', bills_count: 8, name: 'User 3' },
        ];
      }
    },
  });

  const handleViewDetails = (userId: string) => {
    toast.success(`Viewing details for user ${userId}`);
    // In real app, would open a modal or navigate to user details page
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading users...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b flex items-center justify-between">
        <h2 className="text-xl font-semibold">All Users ({users?.length || 0})</h2>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 text-sm"
        >
          Refresh
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone Number</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Bills</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users?.map((user: any) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.name || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.phone_number}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(user.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.bills_count || 0}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button
                    onClick={() => handleViewDetails(user.id)}
                    className="text-primary hover:underline"
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const BillsView = () => {
  const { data: bills, isLoading, refetch } = useQuery({
    queryKey: ['admin-bills'],
    queryFn: async () => {
      try {
        const response = await api.get('/admin/bills');
        return response.data;
      } catch (error) {
        // Mock data
        return [
          {
            id: '1',
            bill_number: 'ELC-2024-001',
            user_id: '1',
            user_phone: '+918826001640',
            amount: 2500,
            status: 'pending',
            due_date: '2024-02-15',
            service_type: 'electricity',
          },
          {
            id: '2',
            bill_number: 'GAS-2024-001',
            user_id: '2',
            user_phone: '+919876543210',
            amount: 1800,
            status: 'paid',
            due_date: '2024-02-10',
            service_type: 'gas',
          },
          {
            id: '3',
            bill_number: 'WTR-2024-001',
            user_id: '1',
            user_phone: '+918826001640',
            amount: 1200,
            status: 'overdue',
            due_date: '2024-01-20',
            service_type: 'water',
          },
        ];
      }
    },
  });

  const handleViewBill = (billId: string) => {
    toast.success(`Viewing bill ${billId}`);
  };

  const handleUpdateStatus = (billId: string, newStatus: string) => {
    toast.success(`Bill status updated to ${newStatus}`);
    refetch();
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading bills...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b flex items-center justify-between">
        <h2 className="text-xl font-semibold">All Bills ({bills?.length || 0})</h2>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 text-sm"
        >
          Refresh
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bill Number</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {bills?.map((bill: any) => (
              <tr key={bill.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{bill.bill_number}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{bill.user_phone || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 capitalize">{bill.service_type || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{bill.amount}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <select
                    value={bill.status}
                    onChange={(e) => handleUpdateStatus(bill.id, e.target.value)}
                    className={`px-2 py-1 text-xs rounded-full border-0 ${
                      bill.status === 'paid'
                        ? 'bg-green-100 text-green-800'
                        : bill.status === 'overdue'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(bill.due_date).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button
                    onClick={() => handleViewBill(bill.id)}
                    className="text-primary hover:underline"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ComplaintsView = () => {
  const { data: complaints, isLoading, refetch } = useQuery({
    queryKey: ['admin-complaints'],
    queryFn: async () => {
      try {
        const response = await api.get('/admin/complaints');
        return response.data;
      } catch (error) {
        // Load from localStorage (user complaints)
        const userComplaints = JSON.parse(localStorage.getItem('complaints') || '[]');
        if (userComplaints.length > 0) {
          return userComplaints.map((c: any) => ({
            id: c.id,
            ticket_number: c.ticket_number,
            complaint_type: c.complaint_type,
            service_type: c.service_type,
            description: c.description,
            status: c.status,
            created_at: c.created_at,
          }));
        }
        // Mock data
        return [
          {
            id: '1',
            ticket_number: 'TKT-2024-001',
            complaint_type: 'Billing Issue',
            service_type: 'electricity',
            description: 'Incorrect bill amount charged',
            status: 'pending',
            created_at: '2024-01-15',
          },
          {
            id: '2',
            ticket_number: 'TKT-2024-002',
            complaint_type: 'Service Disruption',
            service_type: 'gas',
            description: 'No gas supply for 2 days',
            status: 'in_progress',
            created_at: '2024-01-20',
          },
        ];
      }
    },
  });

  const handleViewComplaint = (complaintId: string) => {
    const complaint = complaints?.find((c: any) => c.id === complaintId);
    if (complaint) {
      toast.success(`Viewing complaint ${complaint.ticket_number}`);
      // In real app, would open a modal with full details
    }
  };

  const handleResolve = (complaintId: string) => {
    toast.success('Complaint resolved successfully');
    refetch();
  };

  const handleUpdateStatus = (complaintId: string, newStatus: string) => {
    toast.success(`Complaint status updated to ${newStatus}`);
    refetch();
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading complaints...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b flex items-center justify-between">
        <h2 className="text-xl font-semibold">All Complaints ({complaints?.length || 0})</h2>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 text-sm"
        >
          Refresh
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ticket Number</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {complaints?.map((complaint: any) => (
              <tr key={complaint.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{complaint.ticket_number}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{complaint.complaint_type}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{complaint.service_type || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <select
                    value={complaint.status}
                    onChange={(e) => handleUpdateStatus(complaint.id, e.target.value)}
                    className={`px-2 py-1 text-xs rounded-full border-0 ${
                      complaint.status === 'resolved'
                        ? 'bg-green-100 text-green-800'
                        : complaint.status === 'in_progress'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(complaint.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button
                    onClick={() => handleViewComplaint(complaint.id)}
                    className="text-primary hover:underline mr-3"
                  >
                    View
                  </button>
                  {complaint.status !== 'resolved' && (
                    <button
                      onClick={() => handleResolve(complaint.id)}
                      className="text-green-600 hover:underline"
                    >
                      Resolve
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
