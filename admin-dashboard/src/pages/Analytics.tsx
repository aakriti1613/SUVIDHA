import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { ChartBarIcon, CurrencyDollarIcon, UserGroupIcon } from '@heroicons/react/24/outline';

const Analytics = () => {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: async () => {
      try {
        const response = await api.get('/analytics');
        return response.data;
      } catch (error) {
        // Mock analytics data
        return {
          revenueByMonth: [
            { month: 'Jan', revenue: 125000 },
            { month: 'Feb', revenue: 145000 },
            { month: 'Mar', revenue: 165000 },
            { month: 'Apr', revenue: 180000 },
            { month: 'May', revenue: 195000 },
            { month: 'Jun', revenue: 210000 },
          ],
          billsByService: [
            { service: 'Electricity', count: 1200, amount: 450000 },
            { service: 'Gas', count: 800, amount: 320000 },
            { service: 'Water', count: 600, amount: 180000 },
          ],
          userGrowth: [
            { month: 'Jan', users: 850 },
            { month: 'Feb', users: 920 },
            { month: 'Mar', users: 1050 },
            { month: 'Apr', users: 1150 },
            { month: 'May', users: 1200 },
            { month: 'Jun', users: 1250 },
          ],
          paymentMethods: [
            { method: 'PayU', count: 1800, percentage: 65 },
            { method: 'UPI', count: 700, percentage: 25 },
            { method: 'Card', count: 280, percentage: 10 },
          ],
        };
      }
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Analytics</h1>

      {/* Revenue Chart */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <CurrencyDollarIcon className="h-6 w-6 text-green-500" />
          Revenue Trend (Last 6 Months)
        </h2>
        <div className="h-64 flex items-end justify-between gap-2">
          {analytics?.revenueByMonth?.map((item: any, index: number) => {
            const maxRevenue = Math.max(...analytics.revenueByMonth.map((r: any) => r.revenue));
            const height = (item.revenue / maxRevenue) * 100;
            return (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t transition-all hover:from-green-600 hover:to-green-500"
                  style={{ height: `${height}%`, minHeight: '20px' }}
                  title={`${item.month}: ₹${item.revenue.toLocaleString('en-IN')}`}
                />
                <p className="text-xs text-gray-600 mt-2">{item.month}</p>
                <p className="text-xs font-semibold text-gray-900">₹{(item.revenue / 1000).toFixed(0)}k</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bills by Service */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <ChartBarIcon className="h-6 w-6 text-blue-500" />
            Bills by Service
          </h2>
          <div className="space-y-4">
            {analytics?.billsByService?.map((item: any, index: number) => {
              const total = analytics.billsByService.reduce((sum: number, s: any) => sum + s.count, 0);
              const percentage = (item.count / total) * 100;
              return (
                <div key={index}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">{item.service}</span>
                    <span className="text-sm text-gray-600">{item.count} bills</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">₹{item.amount.toLocaleString('en-IN')}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* User Growth */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <UserGroupIcon className="h-6 w-6 text-purple-500" />
            User Growth
          </h2>
          <div className="space-y-3">
            {analytics?.userGrowth?.map((item: any, index: number) => {
              const maxUsers = Math.max(...analytics.userGrowth.map((u: any) => u.users));
              const percentage = (item.users / maxUsers) * 100;
              return (
                <div key={index}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">{item.month}</span>
                    <span className="text-sm font-semibold text-gray-900">{item.users} users</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-white rounded-lg shadow p-6 md:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Payment Methods Distribution</h2>
          <div className="grid grid-cols-3 gap-6">
            {analytics?.paymentMethods?.map((item: any, index: number) => (
              <div key={index} className="text-center">
                <div className="text-3xl font-bold text-gray-900 mb-2">{item.percentage}%</div>
                <div className="text-sm text-gray-600 mb-1">{item.method}</div>
                <div className="text-xs text-gray-500">{item.count} transactions</div>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      index === 0 ? 'bg-blue-500' : index === 1 ? 'bg-green-500' : 'bg-orange-500'
                    }`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
