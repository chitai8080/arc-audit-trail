import { useState } from "react";
import { useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { appChain } from "../lib/chain";
import { EVENT_LOGGER_ABI, eventLoggerAddress } from "../lib/contract";

type CreateLogArgs = {
  category: string;
  message: string;
};

export function useCreateLog() {
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { writeContractAsync, isPending } = useWriteContract();

  const receipt = useWaitForTransactionReceipt({
    chainId: appChain.id,
    hash: txHash,
    query: {
      enabled: Boolean(txHash),
    },
  });

  async function createLog({ category, message }: CreateLogArgs) {
    if (!eventLoggerAddress) {
      setSubmitError("Contract address is missing or invalid.");
      return;
    }

    try {
      setSubmitError(null);
      const hash = await writeContractAsync({
        address: eventLoggerAddress,
        abi: EVENT_LOGGER_ABI,
        functionName: "createLog",
        args: [category, message],
        chainId: appChain.id,
      });
      setTxHash(hash);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to submit transaction.");
      setTxHash(undefined);
    }
  }

  return {
    txHash,
    createLog,
    submitError,
    isSubmitting: isPending,
    isConfirming: receipt.isLoading,
    isSuccess: receipt.isSuccess,
    isReceiptError: receipt.isError,
    receiptError: receipt.error,
  };
}
