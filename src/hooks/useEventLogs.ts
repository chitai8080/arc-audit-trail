import { useCallback, useMemo, useState } from "react";
import { parseAbiItem, type Address } from "viem";
import { usePublicClient } from "wagmi";
import { appChain } from "../lib/chain";
import { eventLoggerAddress, eventLogsStartBlock } from "../lib/contract";

export type LogRecord = {
  blockNumber: bigint;
  logIndex: number;
  txHash: `0x${string}`;
  user: Address;
  category: string;
  message: string;
  timestamp: bigint;
};

const logCreatedEvent = parseAbiItem(
  "event LogCreated(address indexed user, string category, string message, uint256 timestamp)",
);

const MAX_BLOCK_RANGE = 9_000n;

export function useEventLogs() {
  const [logs, setLogs] = useState<LogRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const publicClient = usePublicClient({ chainId: appChain.id });

  const canQuery = useMemo(() => Boolean(publicClient && eventLoggerAddress), [publicClient]);

  const refresh = useCallback(async () => {
    if (!publicClient || !eventLoggerAddress) {
      setError("Contract address or public client is not available.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const latestBlock = await publicClient.getBlockNumber();
      const queryFromBlock = eventLogsStartBlock > latestBlock ? latestBlock : eventLogsStartBlock;
      const chunkedLogs = [] as Awaited<
        ReturnType<typeof publicClient.getLogs<typeof logCreatedEvent>>
      >;

      for (let start = queryFromBlock; start <= latestBlock; start += MAX_BLOCK_RANGE + 1n) {
        const end = start + MAX_BLOCK_RANGE > latestBlock ? latestBlock : start + MAX_BLOCK_RANGE;
        const rangeLogs = await publicClient.getLogs({
          address: eventLoggerAddress,
          event: logCreatedEvent,
          fromBlock: start,
          toBlock: end,
        });
        chunkedLogs.push(...rangeLogs);
      }

      const uniqueBlockNumbers = [...new Set(chunkedLogs.map((item) => item.blockNumber))].filter(
        (value): value is bigint => typeof value === "bigint",
      );

      const blockTimestampPairs = await Promise.all(
        uniqueBlockNumbers.map(async (blockNumber) => {
          const block = await publicClient.getBlock({ blockNumber });
          return [blockNumber, block.timestamp] as const;
        }),
      );

      const blockTimeMap = new Map(blockTimestampPairs);

      const mapped = chunkedLogs
        .map((item) => {
          if (item.blockNumber == null || item.logIndex == null || !item.transactionHash) {
            return null;
          }

          const timestamp = blockTimeMap.get(item.blockNumber);
          if (!timestamp) {
            return null;
          }

          return {
            blockNumber: item.blockNumber,
            logIndex: item.logIndex,
            txHash: item.transactionHash,
            user: item.args.user as Address,
            category: item.args.category as string,
            message: item.args.message as string,
            timestamp,
          } satisfies LogRecord;
        })
        .filter((item): item is LogRecord => Boolean(item))
        .sort((a, b) => {
          if (a.timestamp === b.timestamp) {
            if (a.blockNumber === b.blockNumber) {
              return b.logIndex - a.logIndex;
            }
            return Number(b.blockNumber - a.blockNumber);
          }
          return Number(b.timestamp - a.timestamp);
        });

      setLogs(mapped);
    } catch (queryError) {
      setError(queryError instanceof Error ? queryError.message : "Failed to load logs.");
    } finally {
      setIsLoading(false);
    }
  }, [publicClient]);

  return {
    logs,
    isLoading,
    error,
    canQuery,
    refresh,
  };
}
