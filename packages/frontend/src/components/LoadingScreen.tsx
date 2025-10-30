export function LoadingScreen() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="animate-spin rounded-full border-4 border-accent border-t-transparent p-6" aria-label="Loading" />
    </div>
  );
}
