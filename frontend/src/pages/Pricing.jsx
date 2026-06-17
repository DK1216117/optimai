import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Check, ShieldAlert, Award, Star, Loader2, CreditCard } from "lucide-react";
import { api } from "../utils/api";

const Pricing = () => {
  const navigate = useNavigate();
  const { user, simulateSubscription, refreshProfile } = useAuth();
  
  const [selectedPlan, setSelectedPlan] = useState("Free Trial");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [useSandbox, setUseSandbox] = useState(true); // Default to true for ease of local testing
  const [errorMsg, setErrorMsg] = useState("");

  const plans = [
    {
      name: "Free Trial",
      price: "₹0",
      period: "for 3 days",
      badge: "No Card Needed",
      features: [
        "Create up to 5 daily tasks",
        "Set 1 primary focus area",
        "Basic performance score tracker",
        "Daily note logs",
      ],
      color: "border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40",
      buttonText: "Start Free Trial",
    },
    {
      name: "Monthly Plan",
      price: "₹99",
      period: "per month",
      badge: "Popular Choice",
      features: [
        "Unlimited focus tasks",
        "Up to 3 focus areas & proficiency rating tracking",
        "Daily AI productivity evaluations & constructive advice",
        "Streak counters & experience system access",
        "Milestone badge unlocks & stats history metrics",
      ],
      color: "border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40",
      buttonText: "Get Monthly Access",
    },
    {
      name: "Yearly Plan",
      price: "₹599",
      period: "per year",
      badge: "Best Value",
      features: [
        "All features from Monthly Plan",
        "Save 50% compared to monthly subscription billing",
        "Immediate unlock of the 'Goal Gladiator' special badge",
        "Priority AI coach response speeds",
        "24/7 dedicated system support portal",
      ],
      color: "border-emerald-500/80 dark:border-emerald-400/80 ring-2 ring-emerald-500/20 bg-emerald-50/20 dark:bg-emerald-950/10 scale-105 md:scale-105 z-10",
      buttonText: "Unlock Best Value",
      isBest: true,
    },
  ];

  // Helper to load external scripts (Razorpay Checkout)
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubscriptionContinue = async () => {
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      if (selectedPlan === "Free Trial") {
        // Activate free trial directly using the simulator endpoint
        await simulateSubscription("Free Trial", "trial");
        navigate("/onboarding-goals");
        return;
      }

      // If user chooses Monthly or Yearly and sandbox is toggled
      if (useSandbox) {
        await simulateSubscription(selectedPlan, "active");
        navigate("/onboarding-goals");
        return;
      }

      // Live Razorpay Checkout Integration
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error("Razorpay Checkout failed to load. Please verify internet connection or toggle Sandbox mode.");
      }

      // Create Order on Backend
      const order = await api.post("/api/payment/order", { plan_name: selectedPlan });
      
      // If backend returned a mock key because Razorpay environment keys are empty
      if (order.key_id === "mock_key_id_123456" || order.order_id.startsWith("order_mock_")) {
        console.warn("No active Razorpay keys in backend .env. Auto upgrading via Sandbox.");
        await simulateSubscription(selectedPlan, "active");
        navigate("/onboarding-goals");
        return;
      }

      // Open Razorpay Checkout modal
      const options = {
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: "OptimaAI Portal",
        description: `${selectedPlan} subscription checkout`,
        order_id: order.order_id,
        handler: async function (response) {
          try {
            setIsSubmitting(true);
            await api.post("/api/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await refreshProfile();
            navigate("/onboarding-goals");
          } catch (verifyError) {
            setErrorMsg("Payment validation failed: " + verifyError.message);
          } finally {
            setIsSubmitting(false);
          }
        },
        prefill: {
          email: user?.email || "",
        },
        theme: {
          color: "#10b981", // Emerald 500
        },
        modal: {
          ondismiss: function () {
            setIsSubmitting(false);
          }
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (err) {
      setErrorMsg(err.message || "An error occurred setting up the subscription. Please try Sandbox mode.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background circles */}
      <div className="absolute top-10 right-10 w-96 h-96 bg-emerald-500/10 dark:bg-emerald-400/5 rounded-full blur-[110px] pointer-events-none" />
      
      <div className="max-w-5xl w-full space-y-8 text-center animate-fade-in-up">
        {/* Title */}
        <div className="space-y-3">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Choose Your <span className="shimmer-text">Productivity Plan</span>
          </h2>
          <p className="max-w-xl mx-auto text-sm sm:text-base text-slate-500 dark:text-slate-400">
            Gain full access to the AI coaching system, gamified streak multiplier metrics, and achievements engine.
          </p>
        </div>

        {/* Sandbox Switcher (Useful for reviewer testing) */}
        <div className="flex items-center justify-center space-x-3 p-3 max-w-sm mx-auto bg-slate-100 dark:bg-slate-800/60 border border-slate-200/40 dark:border-slate-800 rounded-2xl">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Sandbox Simulator</span>
          <button
            onClick={() => setUseSandbox(!useSandbox)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              useSandbox ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                useSandbox ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300">
            {useSandbox ? "ON" : "OFF (Razorpay)"}
          </span>
        </div>

        {/* Payment Error */}
        {errorMsg && (
          <div className="flex items-center space-x-2 p-3.5 max-w-lg mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-sm">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 items-stretch max-w-5xl mx-auto px-2">
          {plans.map((plan) => {
            const isSelected = selectedPlan === plan.name;
            return (
              <div
                key={plan.name}
                onClick={() => setSelectedPlan(plan.name)}
                className={`glass-card relative flex flex-col rounded-3xl border p-8 shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-[0.99] transition-all duration-300 cursor-pointer ${
                  plan.color
                } ${isSelected ? "border-emerald-500 dark:border-emerald-400 bg-emerald-500/5 dark:bg-emerald-400/5" : ""}`}
              >
                {/* Ribbon badge */}
                {plan.isBest && (
                  <div className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 flex items-center space-x-1 px-3.5 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[10px] font-extrabold uppercase tracking-wide shadow-md">
                    <Star className="h-3 w-3 fill-white" />
                    <span>Best Value</span>
                  </div>
                )}
                {!plan.isBest && plan.badge && (
                  <div className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 px-3 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold">
                    {plan.badge}
                  </div>
                )}

                <div className="flex-1 space-y-4 text-left">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{plan.name}</h3>
                    <div className="mt-2 flex items-baseline">
                      <span className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">{plan.price}</span>
                      <span className="ml-1 text-sm font-semibold text-slate-500 dark:text-slate-400">{plan.period}</span>
                    </div>
                  </div>

                  <hr className="border-slate-200 dark:border-slate-800" />

                  {/* Checklist */}
                  <ul className="space-y-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <Check className="h-4.5 w-4.5 text-emerald-500 dark:text-emerald-400 shrink-0 mr-2 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6">
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // Avoid double click
                      setSelectedPlan(plan.name);
                      handleSubscriptionContinue();
                    }}
                    disabled={isSubmitting}
                    className={`w-full flex items-center justify-center space-x-2 py-3 rounded-2xl font-bold text-sm shadow-md transition-all active:scale-[0.98] ${
                      isSelected
                        ? "bg-gradient-to-r from-emerald-500 to-indigo-600 text-white hover:brightness-105"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700/80"
                    }`}
                  >
                    {isSubmitting && isSelected ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CreditCard className="h-4 w-4" />
                    )}
                    <span>{isSelected && isSubmitting ? "Processing..." : plan.buttonText}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom submit */}
        <div className="pt-6">
          <button
            onClick={handleSubscriptionContinue}
            disabled={isSubmitting}
            className="rounded-2xl bg-gradient-to-r from-emerald-500 to-indigo-600 text-white text-base font-bold px-10 py-4 shadow-xl hover:shadow-indigo-500/10 hover:scale-[1.03] active:scale-[0.97] transition-all duration-300 disabled:opacity-50 inline-flex items-center space-x-2"
          >
            {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
            <span>Continue with {selectedPlan}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
