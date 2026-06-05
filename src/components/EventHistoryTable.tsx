import { formatAddress, formatTimestamp, txHashToExplorer } from "../lib/format";
import type { LogRecord } from "../hooks/useEventLogs";

type EventHistoryTableProps = {
  logs: LogRecord[];
  isLoading: boolean;
  error: string | null;
  onRefresh: () => Promise<void>;
};

export function EventHistoryTable({ logs, isLoading, error, onRefresh }: EventHistoryTableProps) {
  return (
    <section className="card history-card">
      <div className="history-header">
        <h2>Event History</h2>
        <button type="button" className="button" onClick={() => void onRefresh()} disabled={isLoading}>
          {isLoading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error ? <p className="status error">{error}</p> : null}

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>User</th>
              <th>Category</th>
              <th>Message</th>
              <th>Tx Hash</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-row">
                  No logs found. Submit your first on-chain event.
                </td>
              </tr>
            ) : (
              logs.map((item) => (
                <tr key={`${item.txHash}-${item.logIndex}`}>
                  <td>{formatTimestamp(item.timestamp)}</td>
                  <td>{formatAddress(item.user)}</td>
                  <td>{item.category}</td>
                  <td>{item.message}</td>
                  <td>
                    <a href={txHashToExplorer(item.txHash)} target="_blank" rel="noreferrer">
                      {formatAddress(item.txHash, 8, 6)}
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
