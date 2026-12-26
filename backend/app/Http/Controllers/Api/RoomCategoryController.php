<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\RoomCategoryResource;
use App\Models\RoomCategory;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Catégories de chambres et grille tarifaire par catégorie (§5.3) —
 * permission `rooms.view` (DEC-015).
 */
class RoomCategoryController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return RoomCategoryResource::collection(
            RoomCategory::query()->with('rates')->orderBy('id')->get(),
        );
    }
}
