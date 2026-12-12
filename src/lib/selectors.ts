import { useMemo } from "react";
import { useApp } from "./store";

export function useOwnerData() {
  const { db, user } = useApp();
  return useMemo(() => {
    const id = user?.id ?? "";
    const properties = db.properties.filter((p) => p.ownerId === id);
    const tenants = db.tenants.filter((t) => t.ownerId === id);
    const payments = db.payments.filter((p) => p.ownerId === id);
    const maintenance = db.maintenance.filter((m) => m.ownerId === id);
    const agreements = db.agreements.filter((a) => a.ownerId === id);
    const propertyById = (pid: string) => db.properties.find((p) => p.id === pid);
    const tenantById = (tid: string) => db.tenants.find((t) => t.id === tid);
    return { properties, tenants, payments, maintenance, agreements, propertyById, tenantById };
  }, [db, user]);
}

export function useTenantData() {
  const { db, user } = useApp();
  return useMemo(() => {
    const tenant = db.tenants.find((t) => t.userId === user?.id) ?? null;
    const property = tenant ? db.properties.find((p) => p.id === tenant.propertyId) ?? null : null;
    const owner = property ? db.users.find((u) => u.id === property.ownerId) ?? null : null;
    const payments = tenant ? db.payments.filter((p) => p.tenantId === tenant.id).sort((a, b) => b.month.localeCompare(a.month)) : [];
    const maintenance = tenant ? db.maintenance.filter((m) => m.tenantId === tenant.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [];
    const agreement = tenant ? db.agreements.find((a) => a.tenantId === tenant.id) ?? null : null;
    const notifications = db.notifications.filter((n) => n.userId === user?.id);
    return { tenant, property, owner, payments, maintenance, agreement, notifications };
  }, [db, user]);
}
