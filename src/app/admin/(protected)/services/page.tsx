import { ServicesManager } from "@/components/admin/services-manager";
import { getAllServicesForAdmin } from "@/services/services.service";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const services = await getAllServicesForAdmin();
  return <ServicesManager initialServices={services} />;
}
