import { demoPlans, getDemoPurchases } from "@/lib/demoPlans";

type StoredUser = { userId?: string; firstName?: string; lastName?: string; email?: string };

function getUsers(): StoredUser[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem("users") || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export default function DemoBuyerTable() {
  const users = getUsers();
  const latestByBuyer = new Map<string, ReturnType<typeof getDemoPurchases>[number]>();
  for (const purchase of getDemoPurchases()) latestByBuyer.set(purchase.userId, purchase);
  const purchases = Array.from(latestByBuyer.values()).reverse();

  return (
    <section className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-md">
      <h1 className="text-2xl font-bold text-gray-800">Clients who purchased your plans</h1>
      <p className="mt-2 text-sm text-gray-600">{purchases.length} client{purchases.length === 1 ? "" : "s"} purchased a demo plan in this browser. The latest purchase for each client is shown. No payment was collected.</p>
      <div className="mt-6 overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead className="bg-indigo-50 text-gray-700">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Client</th>
              <th scope="col" className="px-4 py-3 font-semibold">Email</th>
              <th scope="col" className="px-4 py-3 font-semibold">Plan</th>
              <th scope="col" className="px-4 py-3 font-semibold">Amount</th>
              <th scope="col" className="px-4 py-3 font-semibold">Purchase date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {purchases.map((purchase) => {
              const account = users.find((entry) => entry.userId === purchase.userId);
              const name = account?.firstName && account?.lastName
                ? `${account.firstName} ${account.lastName}`
                : purchase.buyerName;
              return (
                <tr key={purchase.id}>
                  <td className="px-4 py-3 text-gray-800">{name}</td>
                  <td className="px-4 py-3 text-gray-700">{account?.email || purchase.buyerEmail || "—"}</td>
                  <td className="px-4 py-3 text-gray-700">{demoPlans.find((plan) => plan.id === purchase.planId)?.name}</td>
                  <td className="px-4 py-3 text-gray-700">₹{purchase.price.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3 text-gray-700">{new Date(purchase.purchasedAt).toLocaleString()}</td>
                </tr>
              );
            })}
            {purchases.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No clients have purchased a demo plan yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
