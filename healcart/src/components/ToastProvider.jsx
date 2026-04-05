import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ToastContext = createContext(null);

function ToastList({ toasts, onDismiss }) {
  return (
    <div className="fixed right-4 top-4 z-[9999] flex w-[92vw] max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={[
            "rounded-2xl border border-white/10 bg-neutral-900/95 p-3 shadow-xl backdrop-blur",
            t.type === "error" ? "text-red-200" : t.type === "success" ? "text-emerald-200" : "text-sky-200",
          ].join(" ")}
          role="status"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              {t.title ? <div className="text-sm font-semibold">{t.title}</div> : null}
              {t.message ? <div className="mt-1 text-sm opacity-90">{t.message}</div> : null}
            </div>
            <button
              className="text-white/60 hover:text-white/90"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss toast"
              type="button"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    ({ type = "info", title, message, durationMs = 5200 }) => {
      const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
      const toast = { id, type, title, message };
      setToasts((prev) => [toast, ...prev].slice(0, 4));

      window.setTimeout(() => dismiss(id), durationMs);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ pushToast }), [pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastList toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

