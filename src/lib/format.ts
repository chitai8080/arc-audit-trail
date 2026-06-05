export function formatAddress(address: string, left = 6, right = 4): string {
  if (!address || address.length <= left + right) {
    return address;
  }

  return `${address.slice(0, left)}...${address.slice(-right)}`;
}

export function formatTimestamp(value: bigint | number): string {
  const timestampMs = Number(value) * 1000;
  if (Number.isNaN(timestampMs)) {
    return "Invalid time";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(timestampMs));
}

export function txHashToExplorer(txHash: string): string {
  return `https://testnet.arcscan.app/tx/${txHash}`;
}
