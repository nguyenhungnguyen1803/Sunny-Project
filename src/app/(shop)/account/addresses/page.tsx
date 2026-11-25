import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { listAddresses } from "@/services/address";
import { AddressBook } from "./address-book";

export const metadata: Metadata = { title: "Sổ địa chỉ" };

export default async function AddressesPage() {
  const me = await requirePageRole();
  const addresses = await listAddresses(me.id);
  return (
    <>
      <PageTitle>Sổ địa chỉ</PageTitle>
      <AddressBook
        addresses={addresses}
        defaultName={[me.lastName, me.firstName].filter(Boolean).join(" ")}
        defaultPhone={me.phone ?? ""}
      />
    </>
  );
}
