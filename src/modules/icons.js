// Lucide icons rendered as inline SVG strings (works in templates and for [data-icon] placeholders).
import {
  ArrowRight, ArrowDown, ArrowUp, Sparkles, Shirt, Clock, ShieldCheck, Check, Lightbulb, WashingMachine, Undo2, Redo2, Send,
  LayoutTemplate, Type, Sticker, Upload, Layers, ImagePlus, Copy, BringToFront, SendToBack, Trash2, Lock, Search, Truck, Store,
  RefreshCw, MessageCircle, MapPin, Mail, Phone, X, Plus, Minus, CircleAlert, CircleCheck, Info, Ruler, ChevronUp, ChevronDown,
  Image, ClipboardCheck,
} from "lucide";

const ICONS = {
  "arrow-right": ArrowRight, "arrow-down": ArrowDown, "arrow-up": ArrowUp, sparkles: Sparkles, shirt: Shirt, clock: Clock,
  "shield-check": ShieldCheck, check: Check, lightbulb: Lightbulb, "washing-machine": WashingMachine, "undo-2": Undo2, "redo-2": Redo2,
  send: Send, "layout-template": LayoutTemplate, type: Type, sticker: Sticker, upload: Upload, layers: Layers, "image-plus": ImagePlus,
  copy: Copy, "bring-to-front": BringToFront, "send-to-back": SendToBack, "trash-2": Trash2, lock: Lock, search: Search, truck: Truck,
  store: Store, "refresh-cw": RefreshCw, "message-circle": MessageCircle, "map-pin": MapPin, mail: Mail, phone: Phone, x: X, plus: Plus,
  minus: Minus, "circle-alert": CircleAlert, "circle-check": CircleCheck, info: Info, ruler: Ruler, "chevron-up": ChevronUp,
  "chevron-down": ChevronDown, image: Image, "clipboard-check": ClipboardCheck,
};

export function icon(name, size = 20) {
  const node = ICONS[name];
  if (!node) return "";
  const inner = node.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(" ")}/>`).join("");
  return `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
}

export function hydrateIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    el.outerHTML = icon(el.dataset.icon, el.dataset.size || 20);
  });
}
