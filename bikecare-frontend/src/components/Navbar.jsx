import { Link, useLocation, useNavigate } from 'react-router-dom';
import apiClient from '../utils/apiClient';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const isAdmin = user?.role === 'admin' || user?.email === 'admin@bikecare.id';

  const handleLogout = async () => {
    try {
      await apiClient.post('/logout');
    } catch (e) {
      // Abaikan jika token sudah kedaluwarsa
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  const navClass = (path) =>
    location.pathname === path
      ? 'text-blue-600 font-semibold border-b-2 border-blue-600 pb-1'
      : 'text-slate-600 hover:text-blue-600 font-medium transition';

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="5.5" cy="17.5" r="3.5" />
              <circle cx="18.5" cy="17.5" r="3.5" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2" />
            </svg>
          </div>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            BikeCare <span className="text-blue-600">Studio</span>
          </span>
        </Link>

        {/* Menu Tengah: Hanya Beranda & Booking Saya */}
        <nav className="flex items-center gap-7 text-sm">
          <Link to="/" className={navClass('/')}>
            Beranda
          </Link>
          {token && (
            <Link to="/my-bookings" className={navClass('/my-bookings')}>
              Booking Saya
            </Link>
          )}
        </nav>

        {/* Kanan: Akun & Admin */}
        <div className="flex items-center gap-3 text-sm">
          {token && user ? (
            <>
              <span className="hidden sm:inline text-slate-700 font-medium">
                Halo, {user.name}
              </span>

              {isAdmin && (
                <Link
                  to="/admin/dashboard"
                  className="px-3.5 py-1.5 rounded-full bg-blue-600 text-white font-semibold text-xs hover:bg-blue-700 transition"
                >
                  Admin Panel
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="px-3.5 py-1.5 rounded-full border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-100 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-1.5 rounded-full text-slate-700 font-semibold hover:bg-slate-100 transition"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="px-4 py-1.5 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
              >
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}