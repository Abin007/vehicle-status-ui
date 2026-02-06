"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type VehicleForm = {
  customer: {
    firstName: string;
    lastName: string;
    phoneNumber: string;
    emailAddress: string;
  };
  vehicleName: string;
  estimator: string;
  dropOff: string;
  rental: boolean;
  promisedDate: string;
  repairStartDate: string;
  hasRepairStarted: boolean;
  repairCompleteDate: string;
  hasRepairCompleted: boolean;
  vehicleOutDate: string;
  followUpDate: string;
  followUpCompleted: boolean;
  actualNoOfDays: string;
  remainingNoOfDays: string;
  vehicleStatus: string;
  droppedOffConfirmed: boolean;
  promisedDateConfirmed: boolean;
  vehicleOutConfirmed: boolean;
};

const initialForm: VehicleForm = {
  customer: {
    firstName: "Abin",
    lastName: "Jones",
    phoneNumber: "5537774422",
    emailAddress: "ava.martinez@example.com",
  },
  vehicleName: "2021 Lexus RX 350",
  estimator: "PHILIP",
  dropOff: "2026-02-12",
  rental: true,
  promisedDate: "2026-02-18",
  repairStartDate: "2026-02-13",
  hasRepairStarted: true,
  repairCompleteDate: "2026-02-17",
  hasRepairCompleted: false,
  vehicleOutDate: "2026-02-20",
  followUpDate: "2026-02-27",
  followUpCompleted: false,
  actualNoOfDays: "4",
  remainingNoOfDays: "3",
  vehicleStatus: "NOT_STARTED",
  droppedOffConfirmed: true,
  promisedDateConfirmed: true,
  vehicleOutConfirmed: true,
};

export default function NewVehiclePage() {
  const router = useRouter();
  const [form, setForm] = useState<VehicleForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const validateForm = () => {
    const requiredFields: Array<[string, string]> = [
      ["First name", form.customer.firstName],
      ["Last name", form.customer.lastName],
      ["Phone number", form.customer.phoneNumber],
      ["Email", form.customer.emailAddress],
      ["Vehicle name", form.vehicleName],
      ["Estimator", form.estimator],
      ["Drop off", form.dropOff],
      ["Promised date", form.promisedDate],
      ["Repair start date", form.repairStartDate],
      ["Repair complete date", form.repairCompleteDate],
      ["Vehicle out date", form.vehicleOutDate],
      ["Follow-up date", form.followUpDate],
      ["Actual days", form.actualNoOfDays],
      ["Remaining days", form.remainingNoOfDays],
    ];

    const missing = requiredFields.find(([, value]) => !value.trim());
    if (missing) {
      return `${missing[0]} is required.`;
    }

    const phoneDigits = form.customer.phoneNumber.replace(/\D/g, "");
    if (!/^\d{10}$/.test(phoneDigits)) {
      return "Phone number must be exactly 10 digits.";
    }

    if (!/^\S+@\S+\.\S+$/.test(form.customer.emailAddress)) {
      return "Email address must be valid.";
    }

    return null;
  };

  const updateCustomer = (field: keyof VehicleForm["customer"]) => {
    return (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({
        ...prev,
        customer: { ...prev.customer, [field]: event.target.value },
      }));
    };
  };

  const updateField =
    (field: keyof VehicleForm) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const target = event.currentTarget;
      const nextValue =
        target instanceof HTMLInputElement && target.type === "checkbox"
          ? target.checked
          : target.value;
      setForm((prev) => ({
        ...prev,
        [field]: nextValue,
      }));
    };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      const validationError = validateForm();
      if (validationError) {
        setError(validationError);
        setSubmitting(false);
        return;
      }
      const payload = {
        ...form,
        actualNoOfDays: Number(form.actualNoOfDays),
        remainingNoOfDays: Number(form.remainingNoOfDays),
      };

      const response = await fetch("http://localhost:8080/vehicles/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      setSuccess(true);
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add vehicle.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b1016]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-[-30%] h-[420px] w-[420px] rounded-full bg-[#2fd3c2]/20 blur-[120px]" />
        <div className="absolute right-[-10%] top-20 h-[520px] w-[520px] rounded-full bg-[#f0b44a]/20 blur-[140px]" />
        <div className="absolute bottom-[-35%] left-[35%] h-[480px] w-[480px] rounded-full bg-[#5b7cff]/20 blur-[160px]" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-4xl flex-col gap-8 px-6 py-10 md:px-10">
        <header className="flex flex-col gap-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/70">
            New vehicle request
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white md:text-4xl">
            Add Vehicle
          </h1>
          <p className="max-w-xl text-sm text-white/60 md:text-base">
            Fill out the customer and repair details, then submit to create a
            new vehicle request.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/10 bg-white/5 p-6"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-white">Customer</h2>
              <label className="block text-sm text-white/70">
                First name
                <input
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                  value={form.customer.firstName}
                  onChange={updateCustomer("firstName")}
                />
              </label>
              <label className="block text-sm text-white/70">
                Last name
                <input
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                  value={form.customer.lastName}
                  onChange={updateCustomer("lastName")}
                />
              </label>
              <label className="block text-sm text-white/70">
                Phone number
                <input
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                  value={form.customer.phoneNumber}
                  onChange={updateCustomer("phoneNumber")}
                />
              </label>
              <label className="block text-sm text-white/70">
                Email
                <input
                  type="email"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                  value={form.customer.emailAddress}
                  onChange={updateCustomer("emailAddress")}
                />
              </label>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-white">Vehicle</h2>
              <label className="block text-sm text-white/70">
                Vehicle name
                <input
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                  value={form.vehicleName}
                  onChange={updateField("vehicleName")}
                />
              </label>
              <label className="block text-sm text-white/70">
                Estimator
                <select
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white focus:border-[#f0b44a] focus:outline-none focus:ring-2 focus:ring-[#f0b44a]/30"
                  value={form.estimator}
                  onChange={updateField("estimator")}
                >
                  <option value="CHRIS">CHRIS</option>
                  <option value="PHILIP">PHILIP</option>
                </select>
              </label>
              <label className="block text-sm text-white/70">
                Vehicle status
                <select
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white focus:border-[#f0b44a] focus:outline-none focus:ring-2 focus:ring-[#f0b44a]/30"
                  value={form.vehicleStatus}
                  onChange={updateField("vehicleStatus")}
                >
                  <option value="NOT_STARTED">NOT_STARTED</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="COMPLETE">COMPLETE</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.rental}
                  onChange={updateField("rental")}
                />
                Rental requested
              </label>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-white">Dates</h2>
              <label className="block text-sm text-white/70">
                Drop off
                <input
                  type="date"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                  value={form.dropOff}
                  onChange={updateField("dropOff")}
                />
              </label>
              <label className="block text-sm text-white/70">
                Promised date
                <input
                  type="date"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                  value={form.promisedDate}
                  onChange={updateField("promisedDate")}
                />
              </label>
              <label className="block text-sm text-white/70">
                Repair start date
                <input
                  type="date"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                  value={form.repairStartDate}
                  onChange={updateField("repairStartDate")}
                />
              </label>
              <label className="block text-sm text-white/70">
                Repair complete date
                <input
                  type="date"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                  value={form.repairCompleteDate}
                  onChange={updateField("repairCompleteDate")}
                />
              </label>
              <label className="block text-sm text-white/70">
                Vehicle out date
                <input
                  type="date"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                  value={form.vehicleOutDate}
                  onChange={updateField("vehicleOutDate")}
                />
              </label>
              <label className="block text-sm text-white/70">
                Follow-up date
                <input
                  type="date"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                  value={form.followUpDate}
                  onChange={updateField("followUpDate")}
                />
              </label>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-white">Confirmations</h2>
              <label className="flex items-center gap-2 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.droppedOffConfirmed}
                  onChange={updateField("droppedOffConfirmed")}
                />
                Dropped off confirmed
              </label>
              <label className="flex items-center gap-2 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.promisedDateConfirmed}
                  onChange={updateField("promisedDateConfirmed")}
                />
                Promised date confirmed
              </label>
              <label className="flex items-center gap-2 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.hasRepairStarted}
                  onChange={updateField("hasRepairStarted")}
                />
                Repair started
              </label>
              <label className="flex items-center gap-2 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.hasRepairCompleted}
                  onChange={updateField("hasRepairCompleted")}
                />
                Repair completed
              </label>
              <label className="flex items-center gap-2 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.vehicleOutConfirmed}
                  onChange={updateField("vehicleOutConfirmed")}
                />
                Vehicle out confirmed
              </label>
              <label className="flex items-center gap-2 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.followUpCompleted}
                  onChange={updateField("followUpCompleted")}
                />
                Follow up completed
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block text-sm text-white/70">
                  Actual days
                  <input
                    type="number"
                    min="0"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                    value={form.actualNoOfDays}
                    onChange={updateField("actualNoOfDays")}
                  />
                </label>
                <label className="block text-sm text-white/70">
                  Remaining days
                  <input
                    type="number"
                    min="0"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#0f1620] px-3 py-2 text-white"
                    value={form.remainingNoOfDays}
                    onChange={updateField("remainingNoOfDays")}
                  />
                </label>
              </div>

              {error ? (
                <div className="rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-200">
                  {error}
                </div>
              ) : null}

              {success ? (
                <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-200">
                  Vehicle added successfully.
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#f0b44a] px-4 py-2 text-sm font-semibold text-[#0b1016] transition hover:bg-[#f0b44a]/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit request"}
            </button>
            <Link
              href="/"
              className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white/80 transition hover:border-white/30 hover:bg-white/15"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
