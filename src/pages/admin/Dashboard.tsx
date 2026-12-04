import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  MessageSquare, 
  TrendingUp, 
  Plus, 
  Eye,
  FileDown,
  ArrowUpRight,
  Clock,
  CalendarDays
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface DashboardStats {
  totalProperties: number;
  forSale: number;
  forRent: number;
  featuredCount: number;
  totalEnquiries: number;
  newEnquiries: number;
  contactedEnquiries: number;
  negotiationEnquiries: number;
}

interface RecentEnquiry {
  id: string;
  name: string;
  email: string;
  message: string;
  status: string;
  created_at: string;
  properties?: { title: string } | null;
}

interface MonthlyData {
  month: string;
  enquiries: number;
  properties: number;
}

const STATUS_COLORS: Record<string, string> = {
  new: '#3b82f6',
  contacted: '#f59e0b',
  negotiation: '#8b5cf6',
  closed: '#6b7280',
};

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProperties: 0,
    forSale: 0,
    forRent: 0,
    featuredCount: 0,
    totalEnquiries: 0,
    newEnquiries: 0,
    contactedEnquiries: 0,
    negotiationEnquiries: 0,
  });
  const [recentEnquiries, setRecentEnquiries] = useState<RecentEnquiry[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [enquiryBreakdown, setEnquiryBreakdown] = useState<{ name: string; value: number; color: string }[]>([]);
  const [dateRange, setDateRange] = useState('6');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [dateRange]);

  const fetchDashboardData = async () => {
    try {
      const monthsAgo = new Date();
      monthsAgo.setMonth(monthsAgo.getMonth() - parseInt(dateRange));

      // Fetch property stats
      const { data: properties } = await supabase
        .from('properties')
        .select('property_type, featured, status, created_at');

      // Fetch enquiry stats
      const { data: enquiries } = await supabase
        .from('enquiries')
        .select('status, created_at');

      if (properties) {
        setStats((prev) => ({
          ...prev,
          totalProperties: properties.length,
          forSale: properties.filter((p) => p.property_type === 'buy').length,
          forRent: properties.filter((p) => p.property_type === 'rent').length,
          featuredCount: properties.filter((p) => p.featured).length,
        }));
      }

      if (enquiries) {
        const newCount = enquiries.filter((e) => e.status === 'new').length;
        const contactedCount = enquiries.filter((e) => e.status === 'contacted').length;
        const negotiationCount = enquiries.filter((e) => e.status === 'negotiation').length;
        const closedCount = enquiries.filter((e) => e.status === 'closed').length;

        setStats((prev) => ({
          ...prev,
          totalEnquiries: enquiries.length,
          newEnquiries: newCount,
          contactedEnquiries: contactedCount,
          negotiationEnquiries: negotiationCount,
        }));

        setEnquiryBreakdown([
          { name: 'New', value: newCount, color: STATUS_COLORS.new },
          { name: 'Contacted', value: contactedCount, color: STATUS_COLORS.contacted },
          { name: 'Negotiation', value: negotiationCount, color: STATUS_COLORS.negotiation },
          { name: 'Closed', value: closedCount, color: STATUS_COLORS.closed },
        ].filter(item => item.value > 0));
      }

      // Build monthly chart data
      const months: MonthlyData[] = [];
      for (let i = parseInt(dateRange) - 1; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        
        const monthEnquiries = enquiries?.filter(e => e.created_at.startsWith(key)).length || 0;
        const monthProperties = properties?.filter(p => p.created_at.startsWith(key)).length || 0;
        
        months.push({ month: label, enquiries: monthEnquiries, properties: monthProperties });
      }
      setMonthlyData(months);

      // Fetch recent enquiries
      const { data: recent } = await supabase
        .from('enquiries')
        .select('id, name, email, message, status, created_at, properties(title)')
        .order('created_at', { ascending: false })
        .limit(5);

      if (recent) {
        setRecentEnquiries(recent as RecentEnquiry[]);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge className="bg-blue-500">New</Badge>;
      case 'contacted':
        return <Badge className="bg-amber-500">Contacted</Badge>;
      case 'negotiation':
        return <Badge className="bg-violet-500">Negotiation</Badge>;
      case 'closed':
        return <Badge variant="secondary">Closed</Badge>;
      case 'in_progress':
        return <Badge className="bg-amber-500">In Progress</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's what's happening.</p>
        </div>
        <div className="flex gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[160px]">
              <CalendarDays className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">Last 3 months</SelectItem>
              <SelectItem value="6">Last 6 months</SelectItem>
              <SelectItem value="12">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
          <Link to="/admin/properties/new">
            <Button variant="gold">
              <Plus className="mr-2 h-4 w-4" />
              Add Property
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProperties}</div>
            <p className="text-xs text-muted-foreground">
              {stats.forSale} for sale, {stats.forRent} for rent
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Featured Listings</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.featuredCount}</div>
            <p className="text-xs text-muted-foreground">Highlighted properties</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Enquiries</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalEnquiries}</div>
            <p className="text-xs text-muted-foreground">All time submissions</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">New Enquiries</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.newEnquiries}</div>
            <p className="text-xs text-blue-600/80">Awaiting response</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Monthly Trends */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Trends</CardTitle>
            <CardDescription>Enquiries & property uploads over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))', 
                      borderRadius: '8px',
                      fontSize: '13px'
                    }} 
                  />
                  <Bar dataKey="enquiries" name="Enquiries" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="properties" name="Properties" fill="hsl(36, 92%, 50%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Enquiry Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Enquiry Status</CardTitle>
            <CardDescription>Current status breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {enquiryBreakdown.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No enquiries yet</p>
            ) : (
              <>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={enquiryBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {enquiryBreakdown.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 space-y-2">
                  {enquiryBreakdown.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ background: item.color }} />
                        <span>{item.name}</span>
                      </div>
                      <span className="font-medium">{item.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Recent Enquiries */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Link to="/admin/properties/new">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="mr-2 h-4 w-4" />
                Add New Property
              </Button>
            </Link>
            <Link to="/admin/properties">
              <Button variant="outline" className="w-full justify-start">
                <Eye className="mr-2 h-4 w-4" />
                View All Properties
              </Button>
            </Link>
            <Link to="/admin/enquiries">
              <Button variant="outline" className="w-full justify-start">
                <MessageSquare className="mr-2 h-4 w-4" />
                Manage Enquiries
              </Button>
            </Link>
            <Link to="/admin/enquiries?export=true">
              <Button variant="outline" className="w-full justify-start">
                <FileDown className="mr-2 h-4 w-4" />
                Export Leads
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Recent Enquiries */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Enquiries</CardTitle>
              <CardDescription>Latest contact form submissions</CardDescription>
            </div>
            <Link to="/admin/enquiries">
              <Button variant="ghost" size="sm">
                View All
                <ArrowUpRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentEnquiries.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No enquiries yet</p>
            ) : (
              <div className="space-y-4">
                {recentEnquiries.map((enquiry) => (
                  <div
                    key={enquiry.id}
                    className="flex items-start justify-between rounded-lg border p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{enquiry.name}</p>
                        {getStatusBadge(enquiry.status)}
                      </div>
                      <p className="text-sm text-muted-foreground">{enquiry.email}</p>
                      {enquiry.properties && (
                        <p className="text-sm text-muted-foreground">
                          Re: {enquiry.properties.title}
                        </p>
                      )}
                      <p className="line-clamp-1 text-sm">{enquiry.message}</p>
                    </div>
                    <p className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(enquiry.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
