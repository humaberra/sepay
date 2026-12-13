// Toast.jsx — small success / error message that disappears after 3 seconds (Module B, Azra)
// Example:
//   const [toast, setToast] = useState(null);
//   setToast({ type: 'success', message: 'Expense added' });
//   <Toast toast={toast} onClose={() => setToast(null)} />
import { useEffect } from 'react';

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClose, 3000); // hide after 3 seconds
    return () => clearTimeout(timer); // clean up if a new toast comes earlier
  }, [toast, onClose]);

  if (!toast) return null;
  return (
    <div className={`toast toast-${toast.type || 'success'}`} role="status" onClick={onClose}>
      {toast.message}
    </div>
  );
}
