import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { getPendingRoleRequests, approveRoleRequest, rejectRoleRequest } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Navbar } from '../components/Navbar';

export default function AdminRoleApprovals() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getPendingRoleRequests();
      setRequests(res || []);
    } catch (err) {
      console.error('Failed to load requests', err);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleApprove = async (id: string) => {
    if (!confirm('Tasdiqlaysizmi?')) return;
    try {
      await approveRoleRequest(id);
      toast.success('Request approved');
      await load();
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.message || err?.message || 'Approve failed';
      toast.error(msg);
    }
  };

  const handleReject = async (id: string) => {
    if (!confirm('Rad etasizmi?')) return;
    try {
      await rejectRoleRequest(id);
      toast.success('Request rejected');
      await load();
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.message || err?.message || 'Reject failed';
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Role Requests — Pending</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <div>Loading...</div>}
          {!loading && requests.length === 0 && <div>No pending requests</div>}

          {!loading && requests.length > 0 && (
            <div className="space-y-4">
              {requests.map((r) => (
                <div key={r._id} className="flex items-center justify-between border rounded p-3">
                  <div>
                    <div className="font-medium">{r.user?.name ?? r.userId}</div>
                    <div className="text-sm text-muted-foreground">{r.user?.email ?? ''}</div>
                    <div className="text-sm text-muted-foreground">Requested role: {r.requestedRole}</div>
                    <div className="text-sm text-gray-500">Status: {r.status} — {new Date(r.createdAt).toLocaleString()}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => handleApprove(r._id)}>Approve</Button>
                    <Button variant="destructive" onClick={() => handleReject(r._id)}>Reject</Button>
                  </div>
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
