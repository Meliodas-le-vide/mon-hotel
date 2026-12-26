<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Lot 2 (DEC-015, §15.3) : catégories de chambres, chambres identifiées par
 * un nom unique (le « numéro unique » du §5.1 est réalisé par ce nom) et
 * grille tarifaire par catégorie (§5.3).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('room_categories', function (Blueprint $table) {
            $table->id();
            $table->string('code', 20)->unique();
            $table->string('name', 100);
            $table->string('description')->nullable();
            $table->timestamps();
        });

        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('room_category_id')->constrained('room_categories');
            $table->string('name', 100)->unique();
            $table->string('floor_or_area', 50);
            $table->string('description')->nullable();
            $table->string('operational_status', 20)->default('libre')->index();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('room_rates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('room_category_id')->constrained('room_categories')->cascadeOnDelete();
            $table->string('rate_type', 30);
            $table->string('label', 80);
            $table->unsignedSmallInteger('duration_value')->nullable();
            $table->string('duration_unit', 10)->nullable();
            $table->unsignedInteger('amount');
            $table->date('valid_from');
            $table->date('valid_until')->nullable();
            $table->timestamps();

            $table->unique(['room_category_id', 'rate_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('room_rates');
        Schema::dropIfExists('rooms');
        Schema::dropIfExists('room_categories');
    }
};
