import { getAddress, isAddress } from "viem";

export interface AddressValidationResult {
  isValid: boolean;
  checksumAddress: `0x${string}` | null;
  error: string | null;
}

export function validateBaseAddress(input: string): AddressValidationResult {
  const trimmed = input.trim();

  if (!trimmed) {
    return {
      isValid: false,
      checksumAddress: null,
      error: "Enter a Base Mainnet token contract address.",
    };
  }

  if (!trimmed.startsWith("0x")) {
    return {
      isValid: false,
      checksumAddress: null,
      error: "Contract address must start with 0x.",
    };
  }

  if (trimmed.length !== 42) {
    return {
      isValid: false,
      checksumAddress: null,
      error: `Invalid length (${trimmed.length}/42 characters). Expected a 20-byte hex address.`,
    };
  }

  if (!isAddress(trimmed, { strict: false })) {
    return {
      isValid: false,
      checksumAddress: null,
      error: "Address contains invalid hexadecimal characters.",
    };
  }

  return {
    isValid: true,
    checksumAddress: getAddress(trimmed),
    error: null,
  };
}

export function shortenAddress(address: string, chars = 4): string {
  if (address.length < chars * 2 + 2) return address;
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}
