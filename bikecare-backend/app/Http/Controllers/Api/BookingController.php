<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class BookingController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $userPk = Schema::hasColumn('users', 'user_id') ? 'user_id' : 'id';
        $servicePk = Schema::hasColumn('services', 'service_id') ? 'service_id' : 'id';
        $bookingPk = Schema::hasColumn('bookings', 'booking_id') ? 'booking_id' : 'id';

        $query = DB::table('bookings')->orderBy($bookingPk, 'desc');

        // Jika bukan admin/mekanik, filter hanya booking milik user yang login
        $role = strtolower($user->role ?? 'customer');
        if ($role !== 'admin' && $role !== 'mechanic') {
            $userId = $user->$userPk ?? $user->id;
            $query->where('user_id', $userId);
        }

        $bookings = $query->get()->map(function ($booking) use ($userPk, $servicePk) {
            $bookingUser = DB::table('users')->where($userPk, $booking->user_id)->first();
            $service = DB::table('services')->where($servicePk, $booking->service_id)->first();

            $booking->user = $bookingUser ? (object) [
                'id'    => $bookingUser->$userPk ?? null,
                'name'  => $bookingUser->name ?? 'Pelanggan',
                'email' => $bookingUser->email ?? '-',
            ] : null;

            $booking->service = $service ? (object) [
                'id'    => $service->$servicePk ?? null,
                'name'  => $service->name ?? 'Layanan Servis',
                'price' => $service->price ?? 0,
            ] : null;

            return $booking;
        });

        return response()->json($bookings);
    }

    public function store(Request $request)
    {
        $servicePk = Schema::hasColumn('services', 'service_id') ? 'service_id' : 'id';
        $userPk = Schema::hasColumn('users', 'user_id') ? 'user_id' : 'id';

        $request->validate([
            'service_id'   => "required|exists:services,{$servicePk}",
            'bike_model'   => 'required|string|max:255',
            'booking_date' => 'required|date',
            'complaint'    => 'required|string',
        ]);

        $user = $request->user();
        $userId = $user->$userPk ?? $user->id;

        $data = [
            'user_id'      => $userId,
            'service_id'   => $request->service_id,
            'bike_model'   => $request->bike_model,
            'booking_date' => $request->booking_date,
            'status'       => 'Pending',
        ];

        // Sesuaikan dengan nama kolom keluhan/catatan di tabel bookings Anda
        if (Schema::hasColumn('bookings', 'complaint')) {
            $data['complaint'] = $request->complaint;
        }
        if (Schema::hasColumn('bookings', 'complaint_notes')) {
            $data['complaint_notes'] = $request->complaint_notes ?? $request->complaint;
        }
        if (Schema::hasColumn('bookings', 'notes')) {
            $data['notes'] = $request->notes ?? $request->complaint;
        }

        if (Schema::hasColumn('bookings', 'created_at')) {
            $data['created_at'] = now();
            $data['updated_at'] = now();
        }

        $id = DB::table('bookings')->insertGetId($data);

        return response()->json([
            'message' => 'Booking berhasil dibuat.',
            'id'      => $id,
        ], 201);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|string|in:Pending,In Progress,Done,Cancelled',
        ]);

        $pk = Schema::hasColumn('bookings', 'booking_id') ? 'booking_id' : 'id';

        $booking = DB::table('bookings')->where($pk, $id)->first();
        if (!$booking) {
            return response()->json(['message' => 'Data booking tidak ditemukan'], 404);
        }

        $updateData = ['status' => $request->status];
        if (Schema::hasColumn('bookings', 'updated_at')) {
            $updateData['updated_at'] = now();
        }

        DB::table('bookings')->where($pk, $id)->update($updateData);

        return response()->json([
            'message' => 'Status pesanan berhasil diperbarui.',
            'status'  => $request->status,
        ]);
    }
}