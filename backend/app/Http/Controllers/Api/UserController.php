<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ListUsersRequest;
use App\Http\Requests\ResetUserPasswordRequest;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\Accounts\UserAccountService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Gestion des comptes — réservée aux porteurs de la permission `users.manage`
 * (administrateur uniquement, DEC-012).
 */
class UserController extends Controller
{
    public function __construct(private readonly UserAccountService $accounts) {}

    public function index(ListUsersRequest $request): AnonymousResourceCollection
    {
        $search = $request->validated('search');

        $users = User::query()
            ->with('roles')
            ->when(is_string($search) && $search !== '', function ($query) use ($search): void {
                $query->where(function ($sub) use ($search): void {
                    $sub->where('name', 'like', '%'.$search.'%')
                        ->orWhere('username', 'like', '%'.$search.'%')
                        ->orWhere('email', 'like', '%'.$search.'%');
                });
            })
            ->orderBy('username')
            ->paginate(15)
            ->withQueryString();

        return UserResource::collection($users);
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        /** @var array<string, mixed> $data */
        $data = $request->validated();

        $user = $this->accounts->create($data, $actor);

        return (new UserResource($user))->response()->setStatusCode(201);
    }

    public function update(UpdateUserRequest $request, User $user): UserResource
    {
        /** @var User $actor */
        $actor = $request->user();

        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new UserResource($this->accounts->update($user, $data, $actor));
    }

    public function activate(Request $request, User $user): UserResource
    {
        /** @var User $actor */
        $actor = $request->user();

        return new UserResource($this->accounts->activate($user, $actor));
    }

    public function deactivate(Request $request, User $user): UserResource
    {
        /** @var User $actor */
        $actor = $request->user();

        return new UserResource($this->accounts->deactivate($user, $actor));
    }

    public function resetPassword(ResetUserPasswordRequest $request, User $user): UserResource
    {
        /** @var User $actor */
        $actor = $request->user();

        return new UserResource(
            $this->accounts->resetPassword($user, (string) $request->validated('password'), $actor),
        );
    }
}
