import { useMemo } from "react";
import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { appChain } from "../lib/chain";
import { formatAddress } from "../lib/format";

export function WalletSection() {
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();

  const wrongNetwork = useMemo(() => isConnected && chainId !== appChain.id, [chainId, isConnected]);

  return (
    <section className="card wallet-card">
      <div>
        <h2>Wallet</h2>
        <p className="hint">Connect your wallet to submit on-chain audit trail logs.</p>
      </div>

      <div className="wallet-actions">
        {!isConnected ? (
          connectors.map((connector) => (
            <button
              key={connector.uid}
              type="button"
              className="button primary"
              onClick={() => connect({ connector })}
              disabled={isPending}
            >
              {isPending ? "Connecting..." : `Connect ${connector.name}`}
            </button>
          ))
        ) : (
          <>
            <div className="wallet-chip">Connected: {formatAddress(address ?? "")}</div>
            {wrongNetwork ? (
              <button
                type="button"
                className="button warning"
                onClick={() => switchChain({ chainId: appChain.id })}
                disabled={isSwitching}
              >
                {isSwitching ? "Switching..." : "Switch to Arc Testnet"}
              </button>
            ) : (
              <button type="button" className="button" onClick={() => disconnect()}>
                Disconnect
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
