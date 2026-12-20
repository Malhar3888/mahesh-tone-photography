import { Loader2 } from "lucide-react";

export default function AdminLoading() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-gray-500">
      <Loader2 className="h-6 w-6 animate-spin text-[#6038F5]" />
      <p className="text-sm">Loading studio workspace...</p>
    </div>
  );
}
