export function DashboardSkeleton() {
  return (
    <div className="flex-1 bg-background">
      {/* Header */}
      <div className="border-b border-border">
        <div className="p-8">
          <div className="h-8 bg-muted rounded w-64 mb-4"></div>
          <div className="h-5 bg-muted rounded w-96"></div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-6">
              <div className="h-4 bg-muted rounded w-32 mb-4"></div>
              <div className="h-8 bg-muted rounded w-40 mb-3"></div>
              <div className="h-4 bg-muted rounded w-24"></div>
            </div>
          ))}
        </div>

        {/* Main content area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Health Status */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="h-5 bg-muted rounded w-32 mb-4"></div>
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-4 bg-muted rounded w-48"></div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="lg:col-span-2">
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="h-5 bg-muted rounded w-40 mb-4"></div>
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-12 bg-muted rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
