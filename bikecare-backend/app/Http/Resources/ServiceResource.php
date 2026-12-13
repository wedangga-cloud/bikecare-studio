<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ServiceResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array {
    return [
        'id'          => $this->service_id,
        'name'        => $this->name,
        'slug'        => $this->slug,
        'bike_type'   => $this->bike_type,
        'description' => $this->description,
        'price'       => (float) $this->price,
        'stock'       => (int) $this->stock,
        'img_url'     => $this->img ? url('storage/' . $this->img) : null,
        'category_id' => $this->category_id,
        'category'    => [
            'id'   => $this->category_id,
            'name' => $this->category?->category,
        ],
        'created_at'  => $this->created_at,
        'updated_at'  => $this->updated_at,
    ];
}
}
