<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Réservations du lot 3 (cahier des charges §5.5, §15.3 ; DEC-021) :
 * une réservation porte sur une seule chambre ; statuts `confirmee`,
 * `arrivee` (lot 4), `annulee`, `non_presentee` ; annulation conservée
 * (aucune suppression) avec auteur, date et motif facultatif.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('clients');
            $table->foreignId('room_id')->constrained('rooms');
            $table->string('reference', 30)->unique();
            $table->dateTime('expected_arrival_at');
            $table->dateTime('expected_departure_at');
            $table->string('status', 20)->default('confirmee')->index();
            $table->unsignedInteger('estimated_amount')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('cancelled_at')->nullable();
            $table->foreignId('cancelled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('cancellation_reason', 255)->nullable();
            $table->timestamps();

            $table->index(['room_id', 'status']);
            $table->index(['expected_arrival_at', 'expected_departure_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservations');
    }
};
