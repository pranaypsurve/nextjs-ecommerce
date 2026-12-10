import type { AddressFields } from "@/lib/addresses/types";
import { prisma } from "@/lib/db/prisma";

export type UserAddressRecord = AddressFields & {
  id: string;
  label: string | null;
  isDefaultShipping: boolean;
  isDefaultBilling: boolean;
};

export async function listUserAddresses(
  userId: string,
): Promise<UserAddressRecord[]> {
  const rows = await prisma.userAddress.findMany({
    where: { userId },
    orderBy: [
      { isDefaultShipping: "desc" },
      { updatedAt: "desc" },
    ],
  });
  return rows.map(mapUserAddress);
}

export async function getUserAddress(
  userId: string,
  addressId: string,
): Promise<UserAddressRecord | null> {
  const row = await prisma.userAddress.findFirst({
    where: { id: addressId, userId },
  });
  return row ? mapUserAddress(row) : null;
}

export async function saveUserAddressFromCheckout(
  userId: string,
  fields: AddressFields,
  options: { label?: string; setDefaultShipping?: boolean },
): Promise<void> {
  const existingCount = await prisma.userAddress.count({
    where: { userId },
  });
  const setDefault =
    options.setDefaultShipping ?? existingCount === 0;

  if (setDefault) {
    await prisma.userAddress.updateMany({
      where: { userId, isDefaultShipping: true },
      data: { isDefaultShipping: false },
    });
  }

  await prisma.userAddress.create({
    data: {
      userId,
      label: options.label?.trim() || null,
      firstName: fields.firstName,
      lastName: fields.lastName,
      phone: fields.phone,
      addressLine1: fields.addressLine1,
      addressLine2: fields.addressLine2?.trim() || null,
      city: fields.city,
      state: fields.state,
      postalCode: fields.postalCode,
      country: fields.country,
      isDefaultShipping: setDefault,
      isDefaultBilling: setDefault && existingCount === 0,
    },
  });
}

function mapUserAddress(row: {
  id: string;
  label: string | null;
  firstName: string;
  lastName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefaultShipping: boolean;
  isDefaultBilling: boolean;
}): UserAddressRecord {
  return {
    id: row.id,
    label: row.label,
    isDefaultShipping: row.isDefaultShipping,
    isDefaultBilling: row.isDefaultBilling,
    firstName: row.firstName,
    lastName: row.lastName,
    phone: row.phone,
    addressLine1: row.addressLine1,
    addressLine2: row.addressLine2 ?? undefined,
    city: row.city,
    state: row.state,
    postalCode: row.postalCode,
    country: row.country,
  };
}