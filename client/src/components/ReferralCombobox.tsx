import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface Referral {
  id: number;
  referredName: string;
  referrerId: number;
}

interface Client {
  id: number;
  name: string;
}

interface ReferralComboboxProps {
  referrals: Referral[];
  clients: Client[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}

export function ReferralCombobox({
  referrals,
  clients,
  value,
  onValueChange,
  placeholder = "Selecione a indicação",
  required = false,
}: ReferralComboboxProps) {
  const [open, setOpen] = useState(false);

  const selectedReferral = referrals.find((ref) => ref.id.toString() === value);
  const selectedReferrer = selectedReferral
    ? clients.find((c) => c.id === selectedReferral.referrerId)
    : null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {selectedReferral && selectedReferrer ? (
            <span>
              {selectedReferral.referredName} (indicado por {selectedReferrer.name})
            </span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar indicação..." />
          <CommandList>
            <CommandEmpty>Nenhuma indicação encontrada.</CommandEmpty>
            <CommandGroup>
              {referrals.map((referral) => {
                const referrer = clients.find((c) => c.id === referral.referrerId);
                return (
                  <CommandItem
                    key={referral.id}
                    value={`${referral.referredName} ${referrer?.name} ${referral.id}`}
                    onSelect={() => {
                      onValueChange(referral.id.toString());
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === referral.id.toString() ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {referral.referredName} (indicado por {referrer?.name})
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
