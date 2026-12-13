<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ServiceController extends Controller
{
    public function index()
    {
        $catPk = Schema::hasColumn('categories', 'category_id') ? 'category_id' : 'id';

        $services = DB::table('services')->get()->map(function ($service) use ($catPk) {
            $category = DB::table('categories')->where($catPk, $service->category_id)->first();

            $service->category = $category;
            $service->category_name = $category
                ? ($category->category_name ?? $category->name ?? 'Servis')
                : 'Servis';

            $raw = $service->img ?? $service->image ?? null;
            $service->img_url = $raw
                ? (str_starts_with($raw, 'http') ? $raw : asset('storage/' . ltrim($raw, '/')))
                : null;

            return $service;
        });

        return response()->json($services);
    }

    public function show($idOrSlug)
    {
        $pk = Schema::hasColumn('services', 'service_id') ? 'service_id' : 'id';
        $catPk = Schema::hasColumn('categories', 'category_id') ? 'category_id' : 'id';

        $query = DB::table('services')->where($pk, $idOrSlug);
        if (Schema::hasColumn('services', 'slug')) {
            $query->orWhere('slug', $idOrSlug);
        }

        $service = $query->first();
        if (!$service) {
            return response()->json(['message' => 'Layanan tidak ditemukan'], 404);
        }

        $category = DB::table('categories')->where($catPk, $service->category_id)->first();
        $service->category = $category;
        $service->category_name = $category
            ? ($category->category_name ?? $category->name ?? 'Servis')
            : 'Servis';

        $raw = $service->img ?? $service->image ?? null;
        $service->img_url = $raw
            ? (str_starts_with($raw, 'http') ? $raw : asset('storage/' . ltrim($raw, '/')))
            : null;

        return response()->json($service);
    }

    public function store(Request $request)
    {
        $catPk = Schema::hasColumn('categories', 'category_id') ? 'category_id' : 'id';

        $request->validate([
            'category_id' => "required|exists:categories,{$catPk}",
            'name'        => 'required|string|max:255',
            'bike_type'   => 'required|string|max:100',
            'price'       => 'required|numeric|min:0',
            'description' => 'nullable|string',
            'img'         => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $data = $request->only(['category_id', 'name', 'bike_type', 'price', 'description']);

        if (Schema::hasColumn('services', 'slug')) {
            $data['slug'] = Str::slug($request->name) . '-' . Str::random(5);
        }

        if ($request->hasFile('img')) {
            $path = $request->file('img')->store('services', 'public');
            $imgCol = Schema::hasColumn('services', 'image') ? 'image' : 'img';
            $data[$imgCol] = $path;
        }

        if (Schema::hasColumn('services', 'created_at')) {
            $data['created_at'] = now();
            $data['updated_at'] = now();
        }

        $id = DB::table('services')->insertGetId($data);

        return response()->json([
            'message' => 'Paket layanan berhasil ditambahkan.',
            'id'      => $id,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $pk = Schema::hasColumn('services', 'service_id') ? 'service_id' : 'id';
        $catPk = Schema::hasColumn('categories', 'category_id') ? 'category_id' : 'id';

        $service = DB::table('services')->where($pk, $id)->first();
        if (!$service) {
            return response()->json(['message' => 'Layanan tidak ditemukan'], 404);
        }

        $request->validate([
            'category_id' => "required|exists:categories,{$catPk}",
            'name'        => 'required|string|max:255',
            'bike_type'   => 'required|string|max:100',
            'price'       => 'required|numeric|min:0',
            'description' => 'nullable|string',
            'img'         => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $data = $request->only(['category_id', 'name', 'bike_type', 'price', 'description']);

        if (Schema::hasColumn('services', 'slug') && $service->name !== $request->name) {
            $data['slug'] = Str::slug($request->name) . '-' . Str::random(5);
        }

        if ($request->hasFile('img')) {
            $imgCol = Schema::hasColumn('services', 'image') ? 'image' : 'img';
            if (!empty($service->$imgCol)) {
                Storage::disk('public')->delete($service->$imgCol);
            }
            $data[$imgCol] = $request->file('img')->store('services', 'public');
        }

        if (Schema::hasColumn('services', 'updated_at')) {
            $data['updated_at'] = now();
        }

        DB::table('services')->where($pk, $id)->update($data);

        return response()->json(['message' => 'Paket layanan berhasil diperbarui.']);
    }

    public function destroy($id)
    {
        $pk = Schema::hasColumn('services', 'service_id') ? 'service_id' : 'id';
        $service = DB::table('services')->where($pk, $id)->first();

        if ($service) {
            $imgCol = Schema::hasColumn('services', 'image') ? 'image' : 'img';
            if (!empty($service->$imgCol)) {
                Storage::disk('public')->delete($service->$imgCol);
            }
            DB::table('services')->where($pk, $id)->delete();
        }

        return response()->json(['message' => 'Paket layanan berhasil dihapus.']);
    }
}