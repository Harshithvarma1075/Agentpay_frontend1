export function LineSkeleton({ width = "100%" }) {
  return <div className="h-3.5 rounded-md animate-shimmer" style={{ width }} />;
}

export function CardSkeleton() {
  return (
    <div className="glass-card p-5 space-y-4">
      <div className="w-10 h-10 rounded-xl animate-shimmer" />
      <div className="space-y-2">
        <LineSkeleton width="60%" />
        <LineSkeleton width="90%" />
        <LineSkeleton width="75%" />
      </div>
    </div>
  );
}

export function TextBlockSkeleton() {
  return (
    <div className="space-y-3">
      <LineSkeleton width="85%" />
      <LineSkeleton width="95%" />
      <LineSkeleton width="60%" />
    </div>
  );
}
