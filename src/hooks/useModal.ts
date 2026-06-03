import { useState } from "react";

export function useModal<T = void>() {
  const [state, setState] = useState<{ open: boolean; data: T | null }>({
    open: false,
    data: null,
  });

  return {
    isOpen: state.open,
    data: state.data,
    open: (data?: T) => setState({ open: true, data: data ?? null }),
    close: () => setState({ open: false, data: null }),
  };
}
