/** Shared address fields (checkout, address book, order snapshot). */
export type AddressFields = {
  firstName: string;
  lastName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export function formatAddressMultiline(
  address: AddressFields,
): string[] {
  const line2 = address.addressLine2?.trim();
  const locality = `${address.city}, ${address.state} ${address.postalCode}`;
  return [
    `${address.firstName} ${address.lastName}`.trim(),
    address.addressLine1,
    ...(line2 ? [line2] : []),
    locality,
    address.country,
    address.phone,
  ];
}