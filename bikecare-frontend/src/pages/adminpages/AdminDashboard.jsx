import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../../utils/apiClient';
import { useServices } from '../../utils/ServiceContext';

export default function AdminDashboard() {
  const { services, isLoading: loadingServices, deleteService } = useServices();
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  const fetchBookings = async () => {
    setLoadingBookings(true);
    try {
      const res = await apiClient.get('/bookings');
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setBookings(list);
    } catch (err) {
      console.error('Gagal memuat daftar booking:', err);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleStatusChange = async (booking, newStatus) => {
    const bookingId = booking.booking_id || booking.id;
    try {
      await apiClient.patch(`/bookings/${bookingId}/status`, { status: newStatus });
      setBookings((prev) =>
        prev.map((item) =>
          (item.booking_id || item.id) === bookingId
            ? { ...item, status: newStatus }
            : item
        )
      );
    } catch (err) {
      console.error('Gagal memperbarui status pesanan:', err);
      alert('Gagal memperbarui status pesanan.');
    }
  };

  const handleDeleteService = async (service) => {
    const serviceId = service.service_id || service.id;
    if (!window.confirm(`Yakin ingin menghapus "${service.name}"?`)) return;

    try {
      await deleteService(serviceId);
      alert('Paket layanan berhasil dihapus.');
    } catch (err) {
      console.error('Gagal menghapus layanan:', err);
      alert('Gagal menghapus paket layanan.');
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(number || 0);
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Done':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'In Progress':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Cancelled':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header Dashboard */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Admin Panel BikeCare Studio
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Kelola antrean servis pelanggan dan katalog paket servis & sparepart
            </p>
          </div>
          <Link
            to="/admin/services/new"
            className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition"
          >
            + Tambah Paket / Sparepart
          </Link>
        </div>

        {/* Bagian 1: Daftar Antrean Servis Pelanggan */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              Daftar Antrean Servis Pelanggan
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              Total: {bookings.length} pesanan
            </span>
          </div>

          {loadingBookings ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Memuat data antrean...
            </div>
          ) : bookings.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Belum ada antrean booking pelanggan.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6">Pelanggan</th>
                    <th className="py-3.5 px-6">Layanan / Sparepart</th>
                    <th className="py-3.5 px-6">Sepeda</th>
                    <th className="py-3.5 px-6">Jadwal</th>
                    <th className="py-3.5 px-6">Catatan</th>
                    <th className="py-3.5 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {bookings.map((booking) => {
                    const bId = booking.booking_id || booking.id;
                    const noteText =
                      booking.complaint || booking.complaint_notes || booking.notes || '-';

                    return (
                      <tr key={bId} className="hover:bg-slate-50/70 transition">
                        <td className="py-4 px-6">
                          <div className="font-bold text-slate-900">
                            {booking.user?.name || 'Pelanggan'}
                          </div>
                          <div className="text-xs text-slate-400">
                            {booking.user?.email || '-'}
                          </div>
                        </td>
                        <td className="py-4 px-6 font-medium text-slate-800">
                          {booking.service?.name || 'Paket Servis'}
                        </td>
                        <td className="py-4 px-6 text-slate-600">
                          {booking.bike_model || '-'}
                        </td>
                        <td className="py-4 px-6 text-slate-600 whitespace-nowrap">
                          {booking.booking_date}
                        </td>
                        <td className="py-4 px-6 text-slate-500 max-w-xs truncate">
                          {noteText}
                        </td>
                        <td className="py-4 px-6">
                          <select
                            value={booking.status || 'Pending'}
                            onChange={(e) => handleStatusChange(booking, e.target.value)}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer focus:outline-none ${getStatusBadgeStyle(
                              booking.status
                            )}`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Done">Done</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Bagian 2: Katalog Paket Servis & Sparepart */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              Katalog Paket Servis & Sparepart
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              Total: {services.length} item
            </span>
          </div>

          {loadingServices ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Memuat katalog...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6">Nama Paket / Sparepart</th>
                    <th className="py-3.5 px-6">Kategori</th>
                    <th className="py-3.5 px-6">Tipe Sepeda</th>
                    <th className="py-3.5 px-6">Harga</th>
                    <th className="py-3.5 px-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {services.map((service) => {
                    const sId = service.service_id || service.id;
                    const catName =
                      service.category?.category_name ||
                      service.category?.name ||
                      service.category_name ||
                      'Servis';

                    return (
                      <tr key={sId} className="hover:bg-slate-50/70 transition">
                        <td className="py-4 px-6 font-bold text-slate-900">
                          {service.name}
                        </td>
                        <td className="py-4 px-6">
                          <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-600 text-xs font-bold">
                            {catName}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-600">
                          {service.bike_type || 'All Bikes'}
                        </td>
                        <td className="py-4 px-6 font-bold text-blue-700">
                          {formatRupiah(service.price)}
                        </td>
                        <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                          <Link
                            to={`/admin/services/edit/${sId}`}
                            className="inline-block px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold transition"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(service)}
                            className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}