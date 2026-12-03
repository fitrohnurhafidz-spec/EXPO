import { createContext, useContext, useEffect, useState } from 'react';
import { sesiUser } from '../api';
import { sesiId, setSesi } from '../api/db';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(sesiUser);
  useEffect(() => {
    const f = () => {
      const u = sesiUser();
      if (!u && sesiId()) { setSesi(null); return; } // akun dinonaktifkan/dihapus: akhiri sesi sepenuhnya
      setUser(u);
    };
    ['lesgo:db', 'lesgo:sesi', 'storage'].forEach((e) => window.addEventListener(e, f));
    f();
    return () => ['lesgo:db', 'lesgo:sesi', 'storage'].forEach((e) => window.removeEventListener(e, f));
  }, []);
  return <Ctx.Provider value={user}>{children}</Ctx.Provider>;
}
export const useUser = () => useContext(Ctx);
export const rumahPeran = (u) => (u ? (u.wajibGantiPw ? '/akun' : { siswa: '/siswa', guru: '/guru', admin: '/admin' }[u.role]) : '/masuk');
