import { isAddress, parseAbi, type Address } from "viem";

export const EVENT_LOGGER_ABI = parseAbi([
  "event LogCreated(address indexed user, string category, string message, uint256 timestamp)",
  "function createLog(string category, string message) external",
]);

const envContractAddress = import.meta.env.VITE_CONTRACT_ADDRESS?.trim();
const envDeployBlock = import.meta.env.VITE_CONTRACT_DEPLOY_BLOCK?.trim();

export const eventLoggerAddress: Address | undefined =
  envContractAddress && isAddress(envContractAddress)
    ? envContractAddress
    : undefined;

export const eventLogsStartBlock =
  envDeployBlock && /^\d+$/.test(envDeployBlock) ? BigInt(envDeployBlock) : 0n;

export const categories = ["SYSTEM", "PAYMENT", "USER", "WORKFLOW"] as const;

export type LogCategory = (typeof categories)[number];
