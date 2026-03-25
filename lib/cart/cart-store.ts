"use client";

import { useSyncExternalStore } from "react";

export type CartSelectedOptionGroup = {
  group_id: string;
  item_ids: string[];
};

export type CartItem = {
  line_id: string;
  product_id: string;
  product_name: string;
  product_image_url: string | null;
  base_price: number;
  quantity: number;
  note: string;
  selected_options: CartSelectedOptionGroup[];
};

export type CartCustomerDraft = {
  full_name: string;
  phone: string;
};

export type CartFulfillmentDraft = {
  type: "table";
  table_code: string;
};

export type CartDraft = {
  business_id: string;
  menu_id: string;
  currency: "TRY";
  session_id: string;
  items: CartItem[];
  customer: CartCustomerDraft;
  fulfillment: CartFulfillmentDraft;
};

const STORAGE_KEY = "qr_menu_cart_v1";
const SESSION_KEY = "qr_menu_session_id_v1";

function createSessionId() {
  if (typeof window === "undefined") return "server-session";
  const existing = window.localStorage.getItem(SESSION_KEY);
  if (existing) return existing;

  const id = crypto.randomUUID();
  window.localStorage.setItem(SESSION_KEY, id);
  return id;
}

function createEmptyCart(): CartDraft {
  return {
    business_id: "",
    menu_id: "",
    currency: "TRY",
    session_id: typeof window !== "undefined" ? createSessionId() : "server-session",
    items: [],
    customer: {
      full_name: "",
      phone: "",
    },
    fulfillment: {
      type: "table",
      table_code: "",
    },
  };
}

let snapshot: CartDraft = createEmptyCart();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function save() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

function load() {
  if (typeof window === "undefined") return;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    snapshot = createEmptyCart();
    return;
  }

  try {
    const parsed = JSON.parse(raw) as CartDraft;
    snapshot = {
      ...createEmptyCart(),
      ...parsed,
      session_id: parsed.session_id || createSessionId(),
    };
  } catch {
    snapshot = createEmptyCart();
  }
}

function setSnapshot(next: CartDraft) {
  snapshot = next;
  save();
  emit();
}

export function initCartStore() {
  load();
  emit();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getCartSnapshot() {
  return snapshot;
}

export function useCart() {
  return useSyncExternalStore(subscribe, getCartSnapshot, getCartSnapshot);
}

export function ensureCartScope(params: {
  business_id: string;
  menu_id: string;
}) {
  const current = getCartSnapshot();

  if (
    !current.business_id ||
    !current.menu_id ||
    (current.business_id === params.business_id && current.menu_id === params.menu_id)
  ) {
    return;
  }

  setSnapshot({
    ...createEmptyCart(),
    business_id: params.business_id,
    menu_id: params.menu_id,
    session_id: current.session_id || createSessionId(),
  });
}

export function addItemToCart(params: {
  business_id: string;
  menu_id: string;
  item: Omit<CartItem, "line_id">;
}) {
  const current = getCartSnapshot();

  const baseCart =
    current.business_id && current.menu_id
      ? current
      : {
          ...createEmptyCart(),
          business_id: params.business_id,
          menu_id: params.menu_id,
        };

  const sameScope =
    baseCart.business_id === params.business_id &&
    baseCart.menu_id === params.menu_id;

  const workingCart = sameScope
    ? baseCart
    : {
        ...createEmptyCart(),
        business_id: params.business_id,
        menu_id: params.menu_id,
        session_id: baseCart.session_id || createSessionId(),
      };

  const newItem: CartItem = {
    ...params.item,
    line_id: crypto.randomUUID(),
  };

  setSnapshot({
    ...workingCart,
    business_id: params.business_id,
    menu_id: params.menu_id,
    items: [...workingCart.items, newItem],
  });
}

export function removeCartLine(line_id: string) {
  const current = getCartSnapshot();

  setSnapshot({
    ...current,
    items: current.items.filter((i) => i.line_id !== line_id),
  });
}

export function setCartItemQuantity(line_id: string, quantity: number) {
  const current = getCartSnapshot();

  setSnapshot({
    ...current,
    items: current.items.map((item) =>
      item.line_id === line_id
        ? {
            ...item,
            quantity: Math.max(1, quantity),
          }
        : item
    ),
  });
}

export function setCustomerDraft(customer: Partial<CartCustomerDraft>) {
  const current = getCartSnapshot();

  setSnapshot({
    ...current,
    customer: {
      ...current.customer,
      ...customer,
    },
  });
}

export function setFulfillmentDraft(fulfillment: Partial<CartFulfillmentDraft>) {
  const current = getCartSnapshot();

  setSnapshot({
    ...current,
    fulfillment: {
      ...current.fulfillment,
      ...fulfillment,
    },
  });
}

export function clearCart() {
  setSnapshot({
    ...createEmptyCart(),
    session_id: snapshot.session_id || createSessionId(),
  });
}

export function buildCreateOrderPayload() {
  const current = getCartSnapshot();

  return {
    business_id: current.business_id,
    menu_id: current.menu_id,
    customer: {
      full_name: current.customer.full_name,
      phone: current.customer.phone,
    },
    fulfillment: {
      type: current.fulfillment.type,
      table_code: current.fulfillment.table_code,
    },
    items: current.items.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity,
      note: item.note,
      selected_option_item_ids: item.selected_options.flatMap((g) => g.item_ids),
    })),
    client_meta: {
      source: "qr_menu_web",
      session_id: current.session_id,
    },
  };
}

export function getCartEstimatedTotal() {
  const current = getCartSnapshot();

  return current.items.reduce((sum, item) => {
    return sum + item.base_price * item.quantity;
  }, 0);
}