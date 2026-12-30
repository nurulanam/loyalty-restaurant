// Show the rationale only when Android can still ask. Remember showing it,
// including dismissal by Back or backdrop, independently from OS permission.
export async function maybeOfferNotifications({storage, check, show}) {
  const key = 'tableclub.notifications.intro.v1';
  if (storage.getItem(key)) return;
  const { display } = await check();
  if (display !== 'prompt' && display !== 'prompt-with-rationale') return;
  if (show()) storage.setItem(key, 'seen');
}
