/** Opción genérica para selects y comboboxes */
export interface SelectOption<T = string> {
  label: string;
  value: T;
}

/** Par clave-valor genérico */
export interface KeyValue<T = string> {
  key: string;
  value: T;
}
