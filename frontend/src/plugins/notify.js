import { reactive } from "vue";

export const notifyState = reactive({
  show: false,
  message: "",
  type: "success",
});

let hideTimer = null;

export function notify(message, type = "success") {
  clearTimeout(hideTimer);
  notifyState.message = message;
  notifyState.type = type;
  notifyState.show = true;
  hideTimer = setTimeout(() => {
    notifyState.show = false;
  }, 3200);
}

notify.success = (message) => notify(message, "success");
notify.error = (message) => notify(message, "error");
notify.info = (message) => notify(message, "info");
notify.warning = (message) => notify(message, "warning");

export const confirmState = reactive({
  open: false,
  title: "Xác nhận",
  message: "",
  confirmText: "Đồng ý",
  cancelText: "Hủy",
  tone: "danger",
  confirmColor: "primary",
  _resolve: null,
});

export function confirmDialog(options = {}) {
  return new Promise((resolve) => {
    confirmState.title = options.title || "Xác nhận";
    confirmState.message = options.message || "";
    confirmState.confirmText = options.confirmText || "Đồng ý";
    confirmState.cancelText = options.cancelText || "Hủy";
    confirmState.tone = options.tone || "danger";
    confirmState.confirmColor = options.confirmColor || "primary";
    confirmState._resolve = resolve;
    confirmState.open = true;
  });
}

export function resolveConfirm(value) {
  confirmState.open = false;
  const resolver = confirmState._resolve;
  confirmState._resolve = null;
  if (resolver) resolver(!!value);
}

export default notify;
