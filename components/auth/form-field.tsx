import { Input } from "@/components/ui/input";

export function FormField({ label, name, ...props }: React.ComponentProps<typeof Input> & { label: string; name: string }) {
  return <div className="space-y-2"><label htmlFor={name} className="text-sm font-medium">{label}</label><Input id={name} name={name} {...props} /></div>;
}
