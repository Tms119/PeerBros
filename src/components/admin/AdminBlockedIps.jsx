import { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';

export default function AdminBlockedIps({ currentAdminEmail }) {
  const blockedIps = useQuery(api.guards.getBlockedIps);
  const adminUnbanIp = useMutation(api.guards.adminUnbanIp);

  const [selectedIp, setSelectedIp] = useState(null);
  const [adminPassword, setAdminPassword] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isUnbanning, setIsUnbanning] = useState(false);

  const handleUnban = async (e) => {
    e.preventDefault();
    if (!selectedIp || !adminPassword) return;
    setIsUnbanning(true);
    setStatus({ type: '', message: '' });

    try {
      const res = await adminUnbanIp({
        adminEmail: currentAdminEmail || '',
        adminPassword,
        ip: selectedIp,
      });

      if (res?.ok) {
        setStatus({
          type: 'success',
          message: `Unbanned ${selectedIp} for AI chat.`,
        });
        setSelectedIp(null);
        setAdminPassword('');
      } else {
        setStatus({
          type: 'error',
          message: res?.error || 'Failed to unban IP.',
        });
      }
    } catch {
      setStatus({
        type: 'error',
        message: 'Unexpected error while unbanning IP.',
      });
    } finally {
      setIsUnbanning(false);
    }
  };

  if (blockedIps === undefined) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Banned IPs (AI Chat)</h2>
          <p className="text-white/60 text-sm">
            IPs listed here are only banned from chatting with Mithila AI. The rest of the website remains accessible.
          </p>
        </div>
        <div className="bg-white/10 px-3 py-1.5 rounded-lg text-sm text-white/80 font-medium">
          Banned: {blockedIps.length}
        </div>
      </div>

      {status.message && (
        <div
          className={`mb-4 p-3 rounded-xl text-sm ${
            status.type === 'success'
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25'
              : 'bg-red-500/15 text-red-300 border border-red-500/25'
          }`}
        >
          {status.message}
        </div>
      )}

      {blockedIps.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
          <h3 className="text-xl font-medium text-white mb-2">No Banned IPs</h3>
          <p className="text-white/60">
            Visitors banned from AI chat for profanity or repeated off-topic spam will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="py-4 px-6 text-sm font-medium text-white/60">IP Address</th>
                  <th className="py-4 px-6 text-sm font-medium text-white/60">Location / ISP</th>
                  <th className="py-4 px-6 text-sm font-medium text-white/60">Reason</th>
                  <th className="py-4 px-6 text-sm font-medium text-white/60">Banned At</th>
                  <th className="py-4 px-6 text-sm font-medium text-white/60 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {blockedIps.map((entry) => {
                  const date = new Date(entry.blocked_at).toLocaleString();
                  const isEditing = selectedIp === entry.ip;
                  return (
                    <tr key={entry._id} className="hover:bg-white/5 transition-colors">
                      <td className="py-4 px-6 font-mono text-sm text-white">
                        {entry.ip}
                      </td>
                      <td className="py-4 px-6 text-sm text-white/80">
                        <div>{entry.location || 'Unknown location'}</div>
                        {entry.isp && (
                          <div className="text-xs text-white/40">{entry.isp}</div>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-xs bg-red-500/20 text-red-300 px-2.5 py-1 rounded-md font-medium">
                          {entry.block_reason}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-sm text-white/60 whitespace-nowrap">
                        {date}
                      </td>
                      <td className="py-4 px-6 text-right">
                        {!isEditing ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedIp(entry.ip);
                              setAdminPassword('');
                              setStatus({ type: '', message: '' });
                            }}
                            className="text-sm text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            Unban
                          </button>
                        ) : (
                          <form onSubmit={handleUnban} className="inline-flex items-center gap-2">
                            <input
                              type="password"
                              required
                              autoFocus
                              value={adminPassword}
                              onChange={(e) => setAdminPassword(e.target.value)}
                              placeholder="Admin password"
                              className="bg-black/60 border border-white/20 rounded-lg px-2.5 py-1 text-xs text-white placeholder-white/40 focus:outline-none w-36"
                            />
                            <button
                              type="submit"
                              disabled={isUnbanning}
                              className="text-xs font-semibold bg-white text-black px-3 py-1.5 rounded-lg disabled:opacity-50"
                            >
                              {isUnbanning ? 'Saving...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedIp(null);
                                setAdminPassword('');
                              }}
                              className="text-xs text-white/50 hover:text-white px-1"
                            >
                              Cancel
                            </button>
                          </form>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
