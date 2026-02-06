"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type ApiDate = string | null;

type VehicleItem = {
  id?: string;
  _id?: { $oid?: string };
  customer: {
    firstName: string;
    lastName: string;
    phoneNumber: string;
    emailAddress: string;
  };
  vehicleName: string;
  estimator: string;
  dropOff?: ApiDate;
  rental?: boolean;
  promisedDate?: ApiDate;
  repairStartDate?: ApiDate;
  hasRepairStarted?: boolean;
  repairCompleteDate?: ApiDate;
  hasRepairCompleted?: boolean;
  vehicleOutDate?: ApiDate;
  followUpDate?: ApiDate;
  followUpCompleted?: boolean;
  actualNoOfDays?: number;
  remainingNoOfDays?: number;
  vehicleStatus?: string;
  droppedOffConfirmed?: boolean;
  promisedDateConfirmed?: boolean;
  vehicleOutConfirmed?: boolean;
};

type StatusFilter = "ALL" | "NOT_STARTED" | "IN_PROGRESS" | "COMPLETE";

export default function Home() {
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  useEffect(() => {
    let isMounted = true;

    async function loadVehicles() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch("http://localhost:8080/vehicles/getAll");
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }
        const data = (await response.json()) as VehicleItem[];
        if (!isMounted) return;
        setVehicles(Array.isArray(data) ? data : []);
        setSelectedIndex(0);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err instanceof Error ? err.message : "Failed to load vehicles."
        );
        setVehicles([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadVehicles();

    return () => {
      isMounted = false;
    };
  }, []);

  const formatDate = (value?: ApiDate) => {
    if (!value) return "—";
    const date = new Date(value);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  const statusPill = (active: boolean, onLabel: string, offLabel: string) => (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-semibold leading-none ${
        active
          ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-300"
          : "border-white/20 bg-white/10 text-white/60"
      }`}
    >
      {active ? onLabel : offLabel}
    </span>
  );

  const statusChip = (status?: string) => {
    const normalized = status ?? "NOT_STARTED";
    const labelMap: Record<string, string> = {
      NOT_STARTED: "Not Started",
      IN_PROGRESS: "In Progress",
      COMPLETE: "Complete",
    };
    const styles: Record<string, string> = {
      NOT_STARTED: "border-white/20 bg-white/10 text-white/60",
      IN_PROGRESS: "border-amber-400/30 bg-amber-400/15 text-amber-300",
      COMPLETE: "border-emerald-400/30 bg-emerald-400/15 text-emerald-300",
    };
    const label = labelMap[normalized] ?? "Not Started";

    return (
      <span
        className={`inline-flex items-center whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-semibold leading-none ${
          styles[normalized] ?? styles.NOT_STARTED
        }`}
      >
        {label}
      </span>
    );
  };

  const statusLabel = (status?: string) => {
    const labelMap: Record<string, string> = {
      NOT_STARTED: "Not Started",
      IN_PROGRESS: "In Progress",
      COMPLETE: "Complete",
    };

    return labelMap[status ?? "NOT_STARTED"] ?? "Not Started";
  };

  const resolvedId = (vehicle?: VehicleItem) =>
    vehicle?.id ?? vehicle?._id?.$oid ?? "";

  const stats = useMemo(
    () => [
      {
        label: "Not started",
        value: `${vehicles.filter((v) => v.vehicleStatus === "NOT_STARTED").length}`,
        delta: "Awaiting work",
        key: "NOT_STARTED" as const,
      },
      {
        label: "In progress",
        value: `${vehicles.filter((v) => v.vehicleStatus === "IN_PROGRESS").length}`,
        delta: "Being repaired",
        key: "IN_PROGRESS" as const,
      },
      {
        label: "Complete",
        value: `${vehicles.filter((v) => v.vehicleStatus === "COMPLETE").length}`,
        delta: "Ready for pickup",
        key: "COMPLETE" as const,
      },
    ],
    [vehicles]
  );

  const filteredVehicles = useMemo(() => {
    if (statusFilter === "ALL") return vehicles;
    return vehicles.filter((v) => v.vehicleStatus === statusFilter);
  }, [statusFilter, vehicles]);

  useEffect(() => {
    if (selectedIndex >= filteredVehicles.length) {
      setSelectedIndex(0);
    }
  }, [filteredVehicles, selectedIndex]);

  const selected = filteredVehicles[selectedIndex];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b1016]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-[-30%] h-[420px] w-[420px] rounded-full bg-[#2fd3c2]/20 blur-[120px]" />
        <div className="absolute right-[-10%] top-20 h-[520px] w-[520px] rounded-full bg-[#f0b44a]/20 blur-[140px]" />
        <div className="absolute bottom-[-35%] left-[35%] h-[480px] w-[480px] rounded-full bg-[#5b7cff]/20 blur-[160px]" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 py-10 md:px-10">
        <header className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/70">
              Elite AutoWerks
            </div>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white md:text-4xl">
              Vehicle Status Dashboard
            </h1>
            <p className="max-w-xl text-sm text-white/60 md:text-base">
              Quick overview of vehicles and a full detail panel for the selected
              record.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/vehicles/new"
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0b1016] transition hover:bg-white/90"
            >
              Add vehicle
            </Link>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          {stats.map((stat) => (
            <button
              key={stat.label}
              type="button"
              onClick={() => setStatusFilter(stat.key)}
              className={`rounded-2xl border p-4 text-left transition ${
                statusFilter === stat.key
                  ? "border-white/40 bg-white/15"
                  : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10"
              }`}
            >
              <div className="text-xs uppercase tracking-[0.2em] text-white/50">
                {stat.label}
              </div>
              <div className="mt-3 text-2xl font-semibold text-white">
                {stat.value}
              </div>
              <div className="mt-2 text-sm text-white/60">{stat.delta}</div>
            </button>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Vehicle summary
              </h2>
              <div className="text-xs text-white/50">
                {loading ? "Loading data..." : "Latest data loaded"}
              </div>
            </div>

            {error ? (
              <div className="rounded-2xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-200">
                {error}
              </div>
            ) : null}

            

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setStatusFilter("ALL")}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] ${
                  statusFilter === "ALL"
                    ? "border-white/40 bg-white/15 text-white"
                    : "border-white/15 bg-white/5 text-white/60 hover:border-white/30 hover:bg-white/10"
                }`}
              >
                All
              </button>
              {stats.map((stat) => (
                <button
                  key={stat.key}
                  type="button"
                  onClick={() => setStatusFilter(stat.key)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] ${
                    statusFilter === stat.key
                      ? "border-white/40 bg-white/15 text-white"
                      : "border-white/15 bg-white/5 text-white/60 hover:border-white/30 hover:bg-white/10"
                  }`}
                >
                  {stat.label}
                </button>
              ))}
            </div>
            {filteredVehicles.length === 0 && !loading ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/60">
                No vehicles.
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              {filteredVehicles.map((vehicle, index) => (
                <article
                  key={vehicle.id ?? vehicle._id?.$oid ?? index}
                  className={`group rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-white/25 hover:bg-white/10 ${
                    index === selectedIndex ? "ring-1 ring-white/30" : ""
                  }`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedIndex(index)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      setSelectedIndex(index);
                    }
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {vehicle.vehicleName}
                      </h3>
                    </div>
                    <div className="mt-1">{statusChip(vehicle.vehicleStatus)}</div>
                  </div>
                  <div className="mt-4 space-y-2 text-sm text-white/70">
                    <div>
                      <div className="text-xs text-white/40">Customer</div>
                      <div className="font-medium text-white">
                        {vehicle.customer.firstName} {vehicle.customer.lastName}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-white/40">Estimator</div>
                      <div className="font-medium text-white">
                        {vehicle.estimator}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h4 className="text-sm font-semibold text-white">Detailed view</h4>
              {!selected ? (
                <div className="mt-4 text-sm text-white/60">
                  Select a vehicle to see details.
                </div>
              ) : (
                <div className="mt-4 space-y-4 text-sm text-white/70">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <div className="text-xs uppercase tracking-[0.2em] text-white/50">
                      Customer
                    </div>
                    <div className="mt-2 text-base font-semibold text-white">
                      {selected.customer.firstName} {selected.customer.lastName}
                    </div>
                    <div className="mt-2 text-sm text-white/60">
                      {selected.customer.phoneNumber}
                    </div>
                    <div className="text-sm text-white/60">
                      {selected.customer.emailAddress}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <div className="text-xs uppercase tracking-[0.2em] text-white/50">
                      Vehicle
                    </div>
                    <div className="mt-2 text-base font-semibold text-white">
                      {selected.vehicleName}
                    </div>
                    <div className="mt-2 text-sm text-white/60">
                      Estimator: {selected.estimator}
                    </div>
                    <div className="text-sm text-white/60">
                      Status: {statusLabel(selected.vehicleStatus)}
                    </div>
                  </div>

                  <div className="grid gap-3">
                    {[
                      {
                        label: "Drop off",
                        value: formatDate(selected.dropOff),
                        status: Boolean(selected.droppedOffConfirmed),
                        on: "Dropped",
                        off: "Not dropped",
                      },
                      {
                        label: "Promised date",
                        value: formatDate(selected.promisedDate),
                        status: Boolean(selected.promisedDateConfirmed),
                        on: "Confirmed",
                        off: "Pending",
                      },
                      {
                        label: "Repair start",
                        value: formatDate(selected.repairStartDate),
                        status: Boolean(selected.hasRepairStarted),
                        on: "Started",
                        off: "Not started",
                      },
                      {
                        label: "Repair complete",
                        value: formatDate(selected.repairCompleteDate),
                        status: Boolean(selected.hasRepairCompleted),
                        on: "Completed",
                        off: "Not complete",
                      },
                      {
                        label: "Vehicle out",
                        value: formatDate(selected.vehicleOutDate),
                        status: Boolean(selected.vehicleOutConfirmed),
                        on: "Released",
                        off: "In shop",
                      },
                      {
                        label: "Follow up",
                        value: formatDate(selected.followUpDate),
                        status: Boolean(selected.followUpCompleted),
                        on: "Completed",
                        off: "Pending",
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                      >
                        <div className="flex items-center justify-between text-xs text-white/50">
                          <span>{row.label}</span>
                          {statusPill(row.status, row.on, row.off)}
                        </div>
                        <div className="mt-2 text-sm font-semibold text-white">
                          {row.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                      <div className="text-xs text-white/40">Actual days</div>
                      <div className="text-sm font-semibold text-white">
                        {selected.actualNoOfDays ?? "—"}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                      <div className="text-xs text-white/40">Remaining days</div>
                      <div className="text-sm font-semibold text-white">
                        {selected.remainingNoOfDays ?? "—"}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                      <div className="text-xs text-white/40">Rental requested</div>
                      <div className="text-sm font-semibold text-white">
                        {selected.rental ? "Yes" : "No"}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {selected ? (
                <div className="mt-5 flex gap-3">
                  <Link
                    href={`/vehicles/${resolvedId(selected)}/edit`}
                    className="flex-1 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-center text-xs font-semibold uppercase tracking-[0.2em] text-white/70 transition hover:border-white/30 hover:bg-white/15"
                  >
                    Edit vehicle
                  </Link>
                </div>
              ) : null}
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
