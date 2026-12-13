<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;

class AiAdvisorController extends Controller
{
    public function diagnose(Request $request)
    {
        $request->validate([
            'complaint' => 'required|string|max:500',
        ]);

        $complaint = $request->complaint;
        $pk = Schema::hasColumn('services', 'service_id') ? 'service_id' : 'id';

        $allServices = DB::table('services')->get()->map(function ($s) use ($pk) {
            return [
                'id'          => $s->$pk,
                'slug'        => $s->slug ?? $s->$pk,
                'name'        => $s->name,
                'price'       => $s->price,
                'description' => $s->description ?? '',
            ];
        })->values()->all();

        $apiKey = env('GEMINI_API_KEY');

        if (!empty($apiKey)) {
            try {
                $catalogText = collect($allServices)->map(function ($item) {
                    return "ID: {$item['id']} | Nama: {$item['name']} | Harga: Rp {$item['price']} | Deskripsi: {$item['description']}";
                })->implode("\n");

                $prompt = "Kamu adalah mekanik sepeda profesional di BikeCare Studio.\n"
                    . "Keluhan pelanggan: \"{$complaint}\"\n\n"
                    . "Daftar paket servis & sparepart yang tersedia:\n{$catalogText}\n\n"
                    . "Tugasmu:\n"
                    . "1. Berikan diagnosis singkat penyebab masalah dan saran penanganannya (maksimal 2-3 kalimat, bahasa Indonesia ramah & jelas).\n"
                    . "2. Pilih maksimal 2 ID paket dari daftar di atas yang paling relevan.\n"
                    . "Balas HANYA dalam format JSON valid tanpa markdown seperti ini:\n"
                    . '{"diagnosis": "penjelasan singkat", "recommended_ids": [1, 2]}';

                $response = Http::timeout(15)->post(
                    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={$apiKey}",
                    [
                        'contents' => [
                            ['parts' => [['text' => $prompt]]]
                        ],
                        'generationConfig' => [
                            'responseMimeType' => 'application/json',
                        ],
                    ]
                );

                if ($response->successful()) {
                    $rawText = $response->json('candidates.0.content.parts.0.text');
                    $cleaned = preg_replace('/^```json|```$/m', '', trim($rawText));
                    $parsed = json_decode($cleaned, true);

                    if (is_array($parsed) && !empty($parsed['diagnosis'])) {
                        $recIds = $parsed['recommended_ids'] ?? [];
                        $recommendations = collect($allServices)
                            ->filter(fn($s) => in_array($s['id'], $recIds))
                            ->values()
                            ->all();

                        return response()->json([
                            'diagnosis'       => $parsed['diagnosis'],
                            'recommendations' => $recommendations,
                        ]);
                    }
                }
            } catch (\Throwable $e) {
                // Fallback otomatis ke pencocokan kata kunci lokal
            }
        }

        $stopWords = [
            'dan', 'atau', 'yang', 'saya', 'pada', 'untuk', 'tidak', 'bisa',
            'ada', 'ini', 'itu', 'ke', 'di', 'bermasalah', 'rusak', 'bunyi', 'aneh'
        ];

        $keywords = array_filter(
            explode(' ', strtolower(preg_replace('/[^a-zA-Z0-9\s]/', '', $complaint))),
            fn($w) => strlen($w) >= 2 && !in_array($w, $stopWords)
        );

        $matched = collect($allServices)
            ->map(function ($s) use ($keywords) {
                $nameText = strtolower($s['name']);
                $descText = strtolower($s['description']);
                $score = 0;

                foreach ($keywords as $word) {
                    if (preg_match('/\b' . preg_quote($word, '/') . '\b/', $nameText)) {
                        $score += 3;
                    } elseif (str_contains($nameText, $word)) {
                        $score += 2;
                    } elseif (str_contains($descText, $word)) {
                        $score += 1;
                    }
                }

                $s['match_score'] = $score;
                return $s;
            })
            ->filter(fn($s) => $s['match_score'] > 0)
            ->sortByDesc('match_score')
            ->take(2)
            ->map(function ($s) {
                unset($s['match_score']);
                return $s;
            })
            ->values()
            ->all();

        if (empty($matched) && !empty($allServices)) {
            $matched = array_slice($allServices, 0, 2);
        }

        return response()->json([
            'diagnosis'       => "Berdasarkan keluhan \"{$complaint}\", komponen terkait perlu segera diperiksa keausan dan penyetelannya agar perpindahan maupun pengereman kembali presisi dan aman digunakan. Berikut rekomendasi paket layanan/sparepart yang sesuai untuk sepeda Anda:",
            'recommendations' => $matched,
        ]);
    }
}