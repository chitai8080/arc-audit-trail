import { arcTestnet } from "viem/chains";

const envChainId = Number(import.meta.env.VITE_CHAIN_ID ?? arcTestnet.id);
const envRpcUrl = import.meta.env.VITE_RPC_URL?.trim();

export const appChain = {
  ...arcTestnet,
  id: Number.isNaN(envChainId) ? arcTestnet.id : envChainId,
  rpcUrls: {
    default: {
      http: [envRpcUrl || arcTestnet.rpcUrls.default.http[0]],
    },
    public: {
      http: [envRpcUrl || arcTestnet.rpcUrls.default.http[0]],
    },
  },
};

export const appRpcUrl = appChain.rpcUrls.default.http[0];
