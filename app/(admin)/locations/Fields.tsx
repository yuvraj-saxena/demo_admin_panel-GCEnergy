import type { Location } from "@prisma/client";

export default function Fields({ value }: { value?: Location }) {
  const fields = [
    ["name", "Name", true], ["address", "Address", false],
    ["contactName", "Contact person", false], ["phone", "Phone", false],
    ["latitude", "Latitude", true], ["longitude", "Longitude", true],
  ] as const;
  return fields.map(([key, title, required]) => (
    <input key={key} name={key} placeholder={title} aria-label={title}
      required={required} defaultValue={value?.[key]} maxLength={120} />
  ));
}