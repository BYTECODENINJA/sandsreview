import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import ApiClient from "@/lib/apiClient";
import { toast } from "sonner";

interface ResetRequest {
  id: string;
  email: string;
  status: string;
  requestedAt: string;
  userId: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

export function ResetManager() {
  const [requests, setRequests] = useState<ResetRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await ApiClient.listResetRequests();
      setRequests(
        data.map((request: any) => ({
          id: request.id,
          email: request.email,
          status: request.status,
          requestedAt: request.requestedAt,
          userId: request.userId,
          user: {
            id: request.user?.id,
            email: request.user?.email,
            name: request.user?.name,
          },
        }))
      );
    } catch (error: any) {
      toast.error(error.message || "Unable to load reset requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const approve = async (id: string) => {
    try {
      setProcessingId(id);
      await ApiClient.approvePasswordResetRequest(id);
      toast.success("Reset request approved. User will be required to reset their password.");
      fetchRequests();
    } catch (error: any) {
      toast.error(error.message || "Failed to approve reset request.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6 py-4">
      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Password Reset Requests</h2>
            <p className="text-sm text-slate-500">
              Review pending reset requests and enforce secure password updates when approved.
            </p>
          </div>
          <Button variant="secondary" onClick={fetchRequests} className="h-11">
            Refresh
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm text-slate-800">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 font-medium uppercase tracking-wide text-slate-500">Requester</th>
              <th className="px-4 py-3 font-medium uppercase tracking-wide text-slate-500">Email</th>
              <th className="px-4 py-3 font-medium uppercase tracking-wide text-slate-500">Submitted</th>
              <th className="px-4 py-3 font-medium uppercase tracking-wide text-slate-500">Status</th>
              <th className="px-4 py-3 font-medium uppercase tracking-wide text-slate-500">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                  Loading reset requests...
                </td>
              </tr>
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                  No pending password reset requests.
                </td>
              </tr>
            ) : (
              requests.map((request) => (
                <tr key={request.id}>
                  <td className="px-4 py-4 align-top text-slate-900">
                    {request.user?.name || "Unknown"}
                  </td>
                  <td className="px-4 py-4 align-top text-slate-900">{request.email}</td>
                  <td className="px-4 py-4 align-top text-slate-600">{new Date(request.requestedAt).toLocaleString()}</td>
                  <td className="px-4 py-4 align-top text-slate-700">{request.status}</td>
                  <td className="px-4 py-4 align-top">
                    <Button
                      variant="secondary"
                      onClick={() => approve(request.id)}
                      disabled={processingId === request.id}
                      className="h-10"
                    >
                      {processingId === request.id ? "Approving..." : "Approve"}
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
