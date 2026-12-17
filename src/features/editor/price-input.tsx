'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { formatPrice, parsePriceToCents, priceToEditable } from '@/features/cards/format';

/**
 * Campo de preço em reais com digitação natural: enquanto a pessoa digita, vê "120" ou "120,5";
 * ao sair do campo, vê "R$ 120,00". O valor em centavos é atualizado a cada tecla, então a prévia
 * e o salvamento acompanham em tempo real.
 */
export function PriceInput({
  id,
  value,
  onChange,
}: {
  id?: string;
  value: number | null;
  onChange: (cents: number | null) => void;
}) {
  const [focused, setFocused] = useState(false);
  const [text, setText] = useState(() => priceToEditable(value));
  const display = focused ? text : value === null ? '' : formatPrice(value);

  return (
    <Input
      id={id}
      value={display}
      inputMode="decimal"
      autoComplete="off"
      placeholder="R$ 0,00"
      maxLength={18}
      onFocus={() => {
        setFocused(true);
        setText(priceToEditable(value));
      }}
      onChange={(event) => {
        const raw = event.target.value;
        setText(raw);
        onChange(parsePriceToCents(raw));
      }}
      onBlur={() => setFocused(false)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    />
  );
}
