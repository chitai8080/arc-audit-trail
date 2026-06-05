import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";
import { appChain, appRpcUrl } from "./chain";

export const wagmiConfig = createConfig({
  chains: [appChain],
  connectors: [injected()],
  transports: {
    [appChain.id]: http(appRpcUrl),
  },
});
