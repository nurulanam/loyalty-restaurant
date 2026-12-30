export function cardMessage(stamps, item, live) {
  if (stamps == null) return 'Refresh your wallet to check this card’s balance.';
  const remaining = 6 - stamps;
  if (remaining <= 0) return live
    ? `Show your QR at the counter to claim a free ${item}.`
    : `Your sample ${item} reward is ready. Practice rewards can’t be redeemed.`;
  return `${remaining} more ${remaining === 1 ? 'stamp' : 'stamps'} for a free ${item}.${live ? '' : ' This is a practice card.'}`;
}
