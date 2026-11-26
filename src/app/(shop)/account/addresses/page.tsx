import type { Metadata } from "next";

import { requirePageRole } from "@/lib/auth";
import { listAddresses } from "@/services/address";
import { AccountHeader } from "../parts";
import { AddressBook } from "./address-book";

export const metadata: Metadata = { title: "Sổ địa chỉ" };

export default async function AddressesPage() {
  const me = await requirePageRole();
  const addresses = await listAddresses(me.id);
  return (
    <>
      <AccountHeader icon="mapPin" title="Sổ địa chỉ" desc={`${addresses.length} địa chỉ đã lưu`} />
      <AddressBook
        addresses={addresses}
        defaultName={[me.lastName, me.firstName].filter(Boolean).join(" ")}
        defaultPhone={me.phone ?? ""}
      />
    </>
  );
}
