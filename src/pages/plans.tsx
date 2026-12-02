import { useState } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Menu } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import Sidebar from "@/components/sidebar";
import { useAuth } from "@/context/AuthContext";
import { isDemoOwner } from "@/lib/demoOwner";
import {
  demoPlans,
  getDemoPurchases,
  saveDemoPurchase,
  type DemoPlanId,
} from "@/lib/demoPlans";

const formatMoney = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export default function Plans() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [purchases, setPurchases] = useState(getDemoPurchases);
  const [selectedPlan, setSelectedPlan] = useState<DemoPlanId | null>(null);
  const currentPurchase = purchases.filter((purchase) => purchase.userId === user?.userId).at(-1);
  const planToConfirm = demoPlans.find((plan) => plan.id === selectedPlan);

  if (isDemoOwner(user?.email)) return <Navigate to="/dashboard" replace />;

  const confirmPurchase = () => {
    if (!user || !planToConfirm) return;
    try {
      setPurchases(saveDemoPurchase({
        id: uuidv4(),
        userId: user.userId,
        buyerName: `${user.firstName} ${user.lastName}`.trim(),
        buyerEmail: user.email,
        planId: planToConfirm.id,
        price: planToConfirm.price,
        purchasedAt: new Date().toISOString(),
      }));
      setSelectedPlan(null);
      toast.success("Demo purchase recorded");
    } catch {
      toast.error("Could not save the demo purchase in this browser");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 lg:pl-64">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="p-4 sm:p-8 max-w-6xl mx-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Demo plans</h1>
            <p className="mt-2 text-gray-600">Choose a plan to simulate a purchase for your college presentation.</p>
          </div>
          <button type="button" onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg bg-indigo-100 text-indigo-600" aria-label="Open menu">
            <Menu size={24} />
          </button>
        </div>

        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Demo only. No payment is collected. Purchases are saved in this browser and are not shared across devices.
        </div>

        <section className="mt-8 grid gap-5 md:grid-cols-2" aria-label="Available plans">
          {demoPlans.map((plan) => (
            <div key={plan.id} className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-800">{plan.name}</h2>
              <p className="mt-2 text-3xl font-bold text-indigo-700">{formatMoney(plan.price)}</p>
              <p className="mt-3 text-gray-600">{plan.description}</p>
              <button type="button" onClick={() => setSelectedPlan(plan.id)} className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700">
                Select {plan.name}
              </button>
            </div>
          ))}
        </section>

        {currentPurchase && (
          <section className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-5">
            <h2 className="font-semibold text-green-900">Your latest demo purchase</h2>
            <p className="mt-1 text-green-800">
              {demoPlans.find((plan) => plan.id === currentPurchase.planId)?.name} · {formatMoney(currentPurchase.price)} · {new Date(currentPurchase.purchasedAt).toLocaleString()}
            </p>
          </section>
        )}

        {planToConfirm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedPlan(null); }}>
            <div role="dialog" aria-modal="true" aria-labelledby="demo-purchase-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <h2 id="demo-purchase-title" className="text-xl font-semibold">Confirm demo purchase</h2>
              <p className="mt-3 text-gray-600">{user?.firstName} {user?.lastName} will be recorded as buying {planToConfirm.name} for {formatMoney(planToConfirm.price)}.</p>
              <p className="mt-2 text-sm text-amber-700">This is a simulation. No payment is collected.</p>
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setSelectedPlan(null)} className="rounded-lg border px-4 py-2">Cancel</button>
                <button type="button" onClick={confirmPurchase} className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">Confirm demo purchase</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
