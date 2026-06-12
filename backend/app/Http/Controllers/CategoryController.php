<?php

namespace App\Http\Controllers;

use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Cache;

class CategoryController extends Controller
{
    /** System categories plus the current user's own (cached 1h per user). */
    public function index(Request $request): AnonymousResourceCollection
    {
        $userId = $request->user()->id;

        $categories = Cache::remember(
            "categories.user.{$userId}",
            now()->addHour(),
            fn () => Category::query()->availableTo($userId)->get(),
        );

        return CategoryResource::collection($categories);
    }
}
