
interface DashboardStateProps {
  isLoading: boolean;
  error: string;
}

const DashboardState = ({
  isLoading,
  error,
}: DashboardStateProps) => {
  if (isLoading) {
    return (
      <div className="py-20 text-center text-gray-400">
        در حال دریافت اطلاعات...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
        {error}
      </div>
    );
  }

  return null;
};

export default DashboardState;
