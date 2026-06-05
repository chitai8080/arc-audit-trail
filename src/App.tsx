import { useEffect } from "react";
import { useAccount } from "wagmi";
import { EventHistoryTable } from "./components/EventHistoryTable";
import { LogForm } from "./components/LogForm";
import { WalletSection } from "./components/WalletSection";
import { useCreateLog } from "./hooks/useCreateLog";
import { useEventLogs } from "./hooks/useEventLogs";
import { appChain } from "./lib/chain";
import { eventLoggerAddress } from "./lib/contract";

function App() {
  const { isConnected, chainId } = useAccount();
  const {
    txHash,
    createLog,
    submitError,
    isSubmitting,
    isConfirming,
    isSuccess,
    isReceiptError,
    receiptError,
  } = useCreateLog();
  const { logs, isLoading, error, refresh, canQuery } = useEventLogs();

  const isReadyToWrite = isConnected && chainId === appChain.id && Boolean(eventLoggerAddress);

  useEffect(() => {
    if (canQuery) {
      void refresh();
    }
  }, [canQuery, refresh]);

  useEffect(() => {
    if (isSuccess) {
      void refresh();
    }
  }, [isSuccess, refresh]);

  return (
    <main className="page">
      <header className="hero">
        <div className="hero-content">
          <span className="badge">Arc Testnet</span>
          <h1>Audit trails</h1>
          <p>
            Record business events on Arc Network via transaction logs and read them back with
            fast event queries.
          </p>
        </div>
      </header>

      <section className="grid">
        <WalletSection />

        {!eventLoggerAddress ? (
          <p className="status error">
            Contract address is missing. Set VITE_CONTRACT_ADDRESS in your .env file.
          </p>
        ) : null}

        {txHash && (isSubmitting || isConfirming) ? (
          <p className="status pending">
            Transaction submitted ({txHash.slice(0, 10)}...). Waiting for confirmation...
          </p>
        ) : null}

        {isSuccess ? <p className="status success">Transaction confirmed successfully.</p> : null}

        {submitError ? <p className="status error">{submitError}</p> : null}
        {isReceiptError ? (
          <p className="status error">
            Confirmation failed: {receiptError?.message ?? "Unknown receipt error."}
          </p>
        ) : null}

        <LogForm
          disabled={!isReadyToWrite}
          isSubmitting={isSubmitting || isConfirming}
          onSubmit={createLog}
        />
        <EventHistoryTable logs={logs} isLoading={isLoading} error={error} onRefresh={refresh} />
      </section>
    </main>
  );
}

export default App;
