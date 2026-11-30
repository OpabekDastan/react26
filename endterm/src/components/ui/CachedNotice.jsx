export function CachedNotice({ show }) {
  if (!show) return null;
  return (
    <p className="notice" role="status">
      📦 You are offline — this is the copy saved on your device. It may be out of date.
    </p>
  );
}
