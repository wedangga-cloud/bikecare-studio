import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import apiClient from '../../utils/apiClient';

export default function MyBookings() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    document.title = 'Riwayat Booking Saya - BikeCare Studio';
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  const { data: bookings = [], isLoading, isError } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: async () => {
      const res = await apiClient.get('/bookings');
      return res.data.data || res.data;
    },
    enabled: !!token,
  });

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'done':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'in progress':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Riwayat Booking Servis</h1>
            <p className="text-sm text-slate-500 mt-1">
              Pantau status pengerjaan sepeda Anda di bengkel BikeCare Studio
            </p>
          </div>
          <Link
            to="/"
            className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
          >
            &larr; Kembali ke Katalog
          </Link>
        </div>

        {isLoading ? (
          <div className="bg-white p-8 rounded-xl shadow-sm text-center text-slate-500">
            Memuat data booking...
          </div>
        ) : isError ? (
          <div className="bg-red-50 p-6 rounded-xl border border-red-200 text-red-700 text-sm">
            Gagal mengambil data booking. Pastikan server backend aktif dan Anda sudah login.
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white p-10 rounded-xl shadow-sm border border-slate-200 text-center">
            <p className="text-slate-600 font-medium mb-2">Belum ada riwayat booking servis.</p>
            <p className="text-sm text-slate-400 mb-5">
              Pilih paket servis atau sparepart di katalog untuk mulai menjadwalkan perawatan sepeda.
            </p>
            <Link
              to="/"
              className="inline-block bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-700"
            >
              Lihat Katalog Layanan
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((item) => (
              <div
                key={item.booking_id || item.id}
                className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-semibold text-slate-900 text-lg">
                      {item.service?.name || 'Paket Servis Sepeda'}
                    </h3>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border uppercase ${getStatusBadge(
                        item.status
                      )}`}
                    >
                      {item.status || 'Pending'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-1">
                    <span className="font-medium">Sepeda:</span> {item.bike_model} &bull;{' '}
                    <span className="font-medium">Tanggal:</span> {item.booking_date}
                  </p>
                  {item.complaint && (
                    <p className="text-sm text-slate-500 mt-1 italic">
                      "{item.complaint}"
                    </p>
                  )}
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-xs text-slate-400 block">Estimasi Biaya</span>
                  <span className="font-bold text-emerald-600 text-base">
                    Rp {Number(item.service?.price || 0).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}