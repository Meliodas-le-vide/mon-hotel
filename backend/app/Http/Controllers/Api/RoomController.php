<?php

namespace App\Http\Controllers\Api;

use App\Enums\RoomOperationalStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\ChangeRoomStatusRequest;
use App\Http\Requests\UpdateRoomRequest;
use App\Http\Resources\RoomResource;
use App\Models\Room;
use App\Models\User;
use App\Services\Rooms\RoomService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Chambres du lot 2 (DEC-015, DEC-016) :
 * - `GET /api/rooms` : permission `rooms.view` ;
 * - `PATCH /api/rooms/{room}` : permission `rooms.manage` ;
 * - `POST /api/rooms/{room}/status` : permission `rooms.status`.
 */
class RoomController extends Controller
{
    public function __construct(private readonly RoomService $rooms) {}

    public function index(): AnonymousResourceCollection
    {
        return RoomResource::collection(
            Room::query()->with('category.rates')->orderBy('id')->get(),
        );
    }

    public function update(UpdateRoomRequest $request, Room $room): RoomResource
    {
        /** @var User $actor */
        $actor = $request->user();

        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new RoomResource($this->rooms->update($room, $data, $actor));
    }

    public function changeStatus(ChangeRoomStatusRequest $request, Room $room): RoomResource
    {
        /** @var User $actor */
        $actor = $request->user();

        $status = RoomOperationalStatus::from((string) $request->validated('status'));

        return new RoomResource($this->rooms->changeStatus($room, $status, $actor));
    }
}
