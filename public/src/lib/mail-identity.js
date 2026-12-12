export function normalizeMailIdentity(input) {
  const senderName = String(input.senderName ?? "").trim();
  const senderAddress = String(input.senderAddress ?? "").trim();
  const replyTo = String(input.replyTo ?? "").trim();
  if (senderName.length > 80 || /[\x00-\x1f\x7f]/.test(senderName)) throw new Error("Invalid sender name.");
  for (const address of [senderAddress, replyTo]) {
    if (address && (address.length > 254 || !/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(address))) throw new Error("Enter a single valid email address.");
  }
  return { senderName, senderAddress, replyTo };
}

export function mailEnvelope(identity, brandName, fallbackFrom) {
  const from = identity?.senderAddress
    ? { name: identity.senderName || brandName, address: identity.senderAddress }
    : fallbackFrom;
  return { from, ...(identity?.replyTo ? { replyTo: identity.replyTo } : {}) };
}
